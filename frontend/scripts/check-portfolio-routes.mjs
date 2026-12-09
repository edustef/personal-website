import assert from "node:assert/strict";
const base = process.env.PORTFOLIO_TEST_URL || "http://127.0.0.1:3000";
const production = process.argv.includes("--production");
let checks = 0;
async function read(path) {
  const response = await fetch(base + path, { redirect: "manual" });
  return { response, body: await response.text() };
}
for (const path of [
  "/en",
  "/ro",
  "/en/about",
  "/ro/despre",
  "/en/privacy-policy",
  "/ro/politica-de-confidentialitate",
]) {
  const { response, body } = await read(path);
  assert.equal(response.status, 200, path);
  assert.ok(!/hreflang=["']es["']/i.test(body), path);
  checks++;
}
for (const [path, target] of [
  ["/en/services/sanity", "/en"],
  ["/ro/servicii/sanity", "/ro"],
  ["/en/roi-calculator", "/en"],
  ["/ro/inapoi-in-anii-00", "/ro"],
  ["/es", "/en"],
  ["/es/agendar", "/en"],
  ["/start-your-project", "/en"],
  ["/en/schedule", "/en"],
  ["/ro/programeaza", "/ro"],
  ["/en/appointments", "/en"],
  ["/ro/programari", "/ro"],
  ["/en/blog", "/en"],
  ["/ro/blog/some-old-post", "/ro"],
]) {
  const { response } = await read(path);
  assert.equal(response.status, 308, path);
  assert.equal(
    new URL(response.headers.get("location"), base).pathname,
    target,
    path
  );
  checks++;
}
const { body: sitemap } = await read("/sitemap.xml");
for (const token of [
  "/es/",
  "roi-calculator",
  "/services/",
  "back-to-00s",
  "/appointments",
  "/programari",
  "/schedule",
  "/blog",
])
  assert.ok(!sitemap.includes(token), `Sitemap leaks ${token}`);
assert.ok(sitemap.includes("/ro/despre"));
assert.ok(sitemap.includes("/en/case-studies/wavenote"), "Sitemap lists case studies");
checks++;
const { response: pdf } = await read("/files/eduard-stefan-resume.pdf");
assert.equal(pdf.status, 200);
assert.match(pdf.headers.get("content-type"), /pdf/);
checks++;
for (const path of [
  "/en/case-studies/wavenote",
  "/ro/studii-de-caz/plinket",
]) {
  const { response, body } = await read(path);
  assert.equal(response.status, 200, path);
  assert.doesNotMatch(body, /<meta name="robots" content="noindex/, path);
  checks++;
}
for (const path of [
  "/en/case-studies/not-a-story",
  "/en/case-studies/citadella",
  "/en/not-a-route",
]) {
  const { response } = await read(path);
  assert.equal(response.status, 404, path);
  checks++;
}
const { body: home } = await read("/en");
assert.ok(!home.includes('"@type":"FAQPage"'));
assert.ok(!home.includes('"@type":"Service"'));
assert.ok(home.includes("/case-studies/wavenote"), "Homepage lists case studies");
checks++;
console.log(
  `${checks} HTTP route, discovery, asset, and content checks passed (${production ? "production" : "development"}).`
);
