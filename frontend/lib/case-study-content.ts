import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";

const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const sectionSchema = z.object({ id: slug, title: text, body: text });
export const caseStudySchema = z
  .object({
    id: slug,
    title: text,
    description: text,
    order: z.number().int().nonnegative(),
    publication: z.enum(["draft", "published"]),
    context: z.enum(["employment", "independent", "personal", "experiment"]),
    lifecycle: z.enum(["shipped", "in-progress", "concept"]),
    role: text,
    year: z.string().regex(/^\d{4}$/),
    imageId: z.enum([
      "citadella",
      "barbershop",
      "omnishoppingapp",
      "frameback",
    ]).optional(),
    imageAlt: text.optional(),
    technologies: z.array(text).min(1),
    sections: z
      .array(sectionSchema)
      .min(1)
      .superRefine((sections, ctx) => {
        const ids = sections.map((section) => section.id);
        if (new Set(ids).size !== ids.length)
          ctx.addIssue({
            code: "custom",
            message: "Section IDs must be unique",
          });
      }),
    approval: z
      .object({
        facts: z.literal(true),
        media: z.literal(true),
        evidence: text,
      })
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.publication === "published" && (!data.imageId || !data.imageAlt)) {
      ctx.addIssue({ code: "custom", path: ["imageId"], message: "Published stories require registered media and alt text" });
    }
    if (data.publication === "published" && !data.approval) {
      ctx.addIssue({
        code: "custom",
        path: ["approval"],
        message:
          "Published stories need approved facts, media permission, and an evidence reference",
      });
    }
    if (
      data.publication === "published" &&
      /\b(TODO|TBD|lorem ipsum)\b/i.test(JSON.stringify(data))
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Published stories cannot contain placeholder copy",
      });
    }
  });
export type CaseStudyData = z.infer<typeof caseStudySchema>;
export type Story = CaseStudyData & {
  slug: string;
  locale: "en" | "ro";
  preview: boolean;
};

export function parseCaseStudy(data: unknown, source: string): CaseStudyData {
  const result = caseStudySchema.safeParse(data);
  if (!result.success)
    throw new Error(
      `${source}: ${result.error.issues.map((issue) => `${issue.path.join(".") || "story"}: ${issue.message}`).join("; ")}`
    );
  return result.data;
}

type ReadOptions = {
  contentRoot: string;
  fixtureRoot?: string;
  draftRoot?: string;
  environment: string;
  preview?: boolean;
};

/** Production and discovery always consume the same published-only list. */
export function readCaseStudies(locale: string, options: ReadOptions): Story[] {
  if (locale !== "en" && locale !== "ro") return [];
  const preview =
    options.environment === "development" && options.preview === true;
  const stories: Story[] = [];
  const read = (base: string, fixture: boolean, draftOnly = false) => {
    const directory = path.join(base, locale);
    if (!fs.existsSync(directory)) return;
    for (const filename of fs
      .readdirSync(directory)
      .filter((name) => name.endsWith(".mdx"))) {
      const { data } = matter(
        fs.readFileSync(path.join(directory, filename), "utf8")
      );
      if (draftOnly && data.publication !== "draft") continue;
      // Legacy MDX without publication approval stays unpublished, not implicitly live.
      if (data.publication !== "published" && data.publication !== "draft")
        continue;
      if (data.publication === "draft" && !preview) continue;
      const parsed = parseCaseStudy(data, `${locale}/${filename}`);
      const storySlug = filename.slice(0, -4);
      if (!slug.safeParse(storySlug).success)
        throw new Error(`Invalid case-study filename: ${filename}`);
      stories.push({
        ...parsed,
        slug: storySlug,
        locale,
        preview: fixture || parsed.publication !== "published",
      });
    }
  };
  read(options.contentRoot, false);
  if (preview && options.draftRoot) read(options.draftRoot, false, true);
  if (preview && options.fixtureRoot) read(options.fixtureRoot, true);
  const ids = new Set<string>();
  const slugs = new Set<string>();
  for (const story of stories) {
    if (ids.has(story.id) || slugs.has(story.slug))
      throw new Error(`Duplicate story identity in ${locale}: ${story.id}`);
    ids.add(story.id);
    slugs.add(story.slug);
  }
  return stories.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
}
