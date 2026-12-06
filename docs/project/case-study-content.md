# Case-study authoring contract

One collection combines employment, independent, personal and experimental projects. There is no fixed project count and no separate Work/Fun page.

Store locale-specific `.mdx` files under `frontend/content/portfolio/en` and `ro`. Frontmatter contains the structured story, including a `sections` array of `{id, title, body}`. Body text is rendered as plain paragraphs, not executable JSX. This first flow does not execute arbitrary MDX components.

Required fields are defined by `caseStudySchema` in `frontend/lib/case-study-content.ts`: stable ID, title/description, explicit numeric order, publication state, project context/lifecycle, personal role, year, registered image ID/alt text, technologies and narrative sections with unique anchors. Translations share the stable ID and may have different filename slugs.

- `publication: draft` is locally previewable only when development preview is enabled. Editorial drafts under `frontend/content/drafts/case-studies/{locale}` are included in this preview; the directory is excluded from production and discovery. Drafts may omit registered images and alt text and render a neutral project-title placeholder instead. Published stories still require both media fields.
- `publication: published` requires `approval.facts: true`, `approval.media: true`, and a nonempty internal `approval.evidence` reference. Keep sensitive source material in its approved private location; only the reference belongs in content.
- Lifecycle (`shipped`, `in-progress`, `concept`) is separate from approval. An approved experiment can publish honestly as an experiment.
- Legacy files without the new publication contract remain unpublished. Do not copy their existing outcome claims without reviewing evidence and permissions.
- Unknown media, invalid published fields, duplicate story identities/slugs/section anchors and placeholder published copy fail with useful validation errors.
- Missing translations do not produce fake alternates or silently translated narratives.

Use `frontend/content/templates/case-study.{en,ro}.mdx` and the development-only fixture as format examples, not as approved client content. The production gallery stays empty until real approved stories are published; that work is tracked in [#12](https://github.com/edustef/personal-website/issues/12). A working preview does not mean the content is approved.

## Appearance

Visitors choose light, dark, or system appearance with the header theme control. Scrolling does not change the theme. On mobile, identity, theme/language controls, and horizontal navigation sit above the page content; desktop retains its side rails.
