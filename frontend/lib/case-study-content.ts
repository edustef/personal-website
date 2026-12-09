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
  });
export type CaseStudyData = z.infer<typeof caseStudySchema>;
export type Story = CaseStudyData & {
  slug: string;
  locale: "en" | "ro";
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
};

/**
 * Every .mdx file in `{contentRoot}/{locale}` is a live case study. A file that
 * doesn't match the schema fails the build instead of quietly disappearing.
 */
export function readCaseStudies(locale: string, options: ReadOptions): Story[] {
  if (locale !== "en" && locale !== "ro") return [];
  const directory = path.join(options.contentRoot, locale);
  if (!fs.existsSync(directory)) return [];
  const stories: Story[] = [];
  for (const filename of fs
    .readdirSync(directory)
    .filter((name) => name.endsWith(".mdx"))) {
    const { data } = matter(
      fs.readFileSync(path.join(directory, filename), "utf8")
    );
    const parsed = parseCaseStudy(data, `${locale}/${filename}`);
    const storySlug = filename.slice(0, -4);
    if (!slug.safeParse(storySlug).success)
      throw new Error(`Invalid case-study filename: ${filename}`);
    stories.push({ ...parsed, slug: storySlug, locale });
  }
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
