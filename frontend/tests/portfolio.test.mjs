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
  context: "employment",
  lifecycle: "shipped",
  role: "Frontend developer",
  year: "2026",
  imageId: "barbershop",
  imageAlt: "A project interface",
  technologies: ["TypeScript"],
  sections: [{ id: "context", title: "Context", body: "Narrative." }],
};
function workspace(t) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-test-"));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const contentRoot = path.join(directory, "content");
  function write(data, filename = "story", locale = "en") {
    const dir = path.join(contentRoot, locale);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, `${filename}.mdx`),
      `---\n${JSON.stringify(data)}\n---\n`
    );
  }
  return { write, options: { contentRoot } };
}
test("a story parses without media, and duplicate section anchors fail", () => {
  assert.equal(parseCaseStudy(valid, "story.mdx").id, "first-story");
  assert.equal(
    parseCaseStudy(
      { ...valid, imageId: undefined, imageAlt: undefined },
      "story.mdx"
    ).id,
    "first-story"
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
test("every file in the content folder is listed, in order", (t) => {
  const { write, options } = workspace(t);
  write({ ...valid, id: "second", order: 2 }, "second");
  write({ ...valid, id: "first", order: 1 }, "first");
  assert.deepEqual(
    readCaseStudies("en", options).map((s) => s.id),
    ["first", "second"]
  );
});
test("an invalid story fails the build rather than silently disappearing", (t) => {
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

test("invalid filenames cannot become route slugs", (t) => {
  const { write, options } = workspace(t);
  write(valid, "Unsafe Name");
  assert.throws(
    () => readCaseStudies("en", options),
    /Invalid case-study filename/
  );
});

test("the real content folder lists every case study in both locales", () => {
  const options = { contentRoot: path.resolve("content/portfolio") };
  const ids = (locale) => readCaseStudies(locale, options).map((s) => s.id).sort();
  assert.deepEqual(ids("en"), ["ivana-psychology", "plinket", "sake", "tuck", "wavenote", "wireframe"]);
  assert.deepEqual(ids("ro"), ["ivana-psychology", "plinket", "sake", "tuck", "wireframe"]);
});
