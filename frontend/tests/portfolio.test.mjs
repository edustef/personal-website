import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { parseCaseStudy, readCaseStudies } from "../lib/case-study-content.ts";
import {
  getLegacyRedirect,
  isSiteLocale,
  siteLocales,
} from "../lib/route-contract.ts";

const valid = {
  id: "first-story",
  title: "A reviewed story",
  description: "Project context",
  order: 1,
  publication: "published",
  context: "employment",
  lifecycle: "shipped",
  role: "Frontend developer",
  year: "2026",
  imageId: "barbershop",
  imageAlt: "A project interface",
  technologies: ["TypeScript"],
  sections: [{ id: "context", title: "Context", body: "Approved narrative." }],
  approval: {
    facts: true,
    media: true,
    evidence: "Internal approval reference",
  },
};
function workspace(t) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-test-"));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const contentRoot = path.join(directory, "content");
  const fixtureRoot = path.join(directory, "fixtures");
  function write(data, filename = "story", locale = "en", fixture = false) {
    const dir = path.join(fixture ? fixtureRoot : contentRoot, locale);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, `${filename}.mdx`),
      `---\n${JSON.stringify(data)}\n---\n`
    );
  }
  return {
    write,
    options: {
      contentRoot,
      fixtureRoot,
      environment: "production",
      preview: false,
    },
  };
}
test("published stories require explicit facts, media permission and evidence", () => {
  assert.equal(parseCaseStudy(valid, "story.mdx").id, "first-story");
  assert.throws(
    () => parseCaseStudy({ ...valid, approval: undefined }, "bad.mdx"),
    /bad.mdx: approval/
  );
  assert.throws(
    () =>
      parseCaseStudy(
        { ...valid, approval: { ...valid.approval, media: false } },
        "bad.mdx"
      ),
    /media/
  );
});
test("a published narrative cannot contain placeholders or duplicate section anchors", () => {
  assert.throws(
    () => parseCaseStudy({ ...valid, title: "TODO write title" }, "bad"),
    /placeholder/
  );
  assert.throws(
    () =>
      parseCaseStudy(
        { ...valid, sections: [valid.sections[0], valid.sections[0]] },
        "bad"
      ),
    /unique/
  );
});
test("production excludes legacy content, drafts, and fixture content even with preview requested", (t) => {
  const { write, options } = workspace(t);
  write({ title: "Legacy case with unreviewed results" }, "legacy");
  write(
    { ...valid, id: "draft", publication: "draft", approval: undefined },
    "draft"
  );
  write(
    { ...valid, id: "fixture", publication: "draft", approval: undefined },
    "fixture",
    "en",
    true
  );
  write(valid);
  assert.deepEqual(
    readCaseStudies("en", { ...options, preview: true }).map((s) => s.id),
    ["first-story"]
  );
});
test("development preview includes valid drafts and fixtures, always labelled preview", (t) => {
  const { write, options } = workspace(t);
  write({ ...valid, publication: "draft", approval: undefined });
  write(
    { ...valid, id: "fixture", publication: "draft", approval: undefined },
    "fixture",
    "en",
    true
  );
  assert.equal(readCaseStudies("en", options).length, 0);
  const stories = readCaseStudies("en", {
    ...options,
    environment: "development",
    preview: true,
  });
  assert.equal(stories.length, 2);
  assert.ok(stories.every((s) => s.preview));
});
test("discovery remains published-only during development", (t) => {
  const { write, options } = workspace(t);
  write({ ...valid, publication: "draft" });
  assert.deepEqual(
    readCaseStudies("en", { ...options, environment: "development" }),
    []
  );
});
test("an invalid published story fails rather than silently disappearing", (t) => {
  const { write, options } = workspace(t);
  write({ ...valid, order: -1 });
  assert.throws(() => readCaseStudies("en", options), /en\/story.mdx: order/);
});
test("identity collisions and unsafe slugs fail with useful errors", (t) => {
  const { write, options } = workspace(t);
  write(valid, "first");
  write(valid, "second");
  assert.throws(
    () => readCaseStudies("en", options),
    /Duplicate story identity/
  );
});
test("explicit ordering is stable and locales never fall back to another language", (t) => {
  const { write, options } = workspace(t);
  write(valid, "late");
  write({ ...valid, id: "earlier", order: 0 }, "early");
  assert.deepEqual(
    readCaseStudies("en", options).map((s) => s.id),
    ["earlier", "first-story"]
  );
  assert.deepEqual(readCaseStudies("ro", options), []);
  assert.deepEqual(readCaseStudies("../en", options), []);
  assert.deepEqual(readCaseStudies("es", options), []);
});
test("known sales and legacy locale routes have deliberate single-hop destinations", () => {
  for (const route of [
    "/en/services/sanity",
    "/en/roi-calculator/",
    "/es/servicios/sanity",
    "/start-your-project",
  ])
    assert.equal(getLegacyRedirect(route), "/en");
  assert.equal(getLegacyRedirect("/ro/servicii/sanity"), "/ro");
  assert.equal(
    getLegacyRedirect("/ro/politic%C4%83-de-confiden%C8%9Bialitate"),
    "/ro/politica-de-confidentialitate"
  );
  for (const route of ["/en/schedule", "/en/appointments", "/en/blog", "/en/blog/old-post", "/es/agendar", "/es/citas", "/es/blog"])
    assert.equal(getLegacyRedirect(route), "/en");
  for (const route of ["/ro/programeaza", "/ro/programari", "/ro/blog", "/ro/blog/old-post"])
    assert.equal(getLegacyRedirect(route), "/ro");
  assert.equal(getLegacyRedirect("/es"), "/en");
});
test("retained and unknown routes are not redirected or treated as legacy locales", () => {
  for (const route of [
    "/en/about",
    "/ro/despre",
    "/en/case-studies/first-story",
    "/en/unknown",
    "/es/unknown",
    "/%zz",
  ])
    assert.equal(getLegacyRedirect(route), null);
  assert.deepEqual(siteLocales, ["en", "ro"]);
  assert.equal(isSiteLocale("es"), false);
});

test("invalid published filenames cannot become route slugs", (t) => {
  const { write, options } = workspace(t);
  write(valid, "Unsafe Name");
  assert.throws(
    () => readCaseStudies("en", options),
    /Invalid case-study filename/
  );
});

 test("selected editorial drafts preview without media and never enter production or discovery", () => {
  const options = { contentRoot: path.resolve("content/portfolio"), draftRoot: path.resolve("content/drafts/case-studies"), environment: "development", preview: true };
  const ids = ["tuck", "sake", "ivana-psychology", "plinket", "wireframe"];
  for (const locale of ["en", "ro"]) {
    const stories = readCaseStudies(locale, options);
    for (const id of ids) {
      const story = stories.find(item => item.id === id);
      assert.ok(story, `${locale}/${id} must be previewable`);
      assert.equal(story.preview, true);
      assert.equal(story.publication, "draft");
    }
    for (const override of [{ environment: "production" }, { preview: false }]) {
      const visible = readCaseStudies(locale, { ...options, ...override });
      assert.ok(visible.every(story => !ids.includes(story.id)));
    }
  }
 });
 test("published stories still require project media", () => {
   assert.throws(() => parseCaseStudy({ ...valid, imageId: undefined }, "missing-media"), /registered media/);
   assert.throws(() => parseCaseStudy({ ...valid, imageAlt: undefined }, "missing-alt"), /registered media/);
 });
