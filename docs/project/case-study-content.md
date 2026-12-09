# Case-study authoring contract

One collection combines employment, independent, personal and experimental projects. There is no fixed project count and no separate Work/Fun page.

Store locale-specific `.mdx` files under `frontend/content/portfolio/en` and `ro`. Frontmatter contains the structured story, including a `sections` array of `{id, title, body}`. Body text is rendered as plain paragraphs, not executable JSX. This first flow does not execute arbitrary MDX components.

Required fields are defined by `caseStudySchema` in `frontend/lib/case-study-content.ts`: stable ID, title/description, explicit numeric order, project context/lifecycle, personal role, year, technologies and narrative sections with unique anchors. A registered image ID and alt text are optional. Translations share the stable ID and may have different filename slugs.

- There are no drafts or publication states. Every `.mdx` file in `frontend/content/portfolio/{locale}` is live on the homepage, its own page and the sitemap. To take a case study down, move or delete its file.
- A file that doesn't match the schema fails the build with a useful error (unknown media, duplicate IDs/slugs/section anchors, invalid fields). Nothing is hidden silently.
- Case studies without registered media use generated placeholder art from `frontend/lib/placeholder-images.ts`, or a title card if there is none.
- Lifecycle (`shipped`, `in-progress`, `concept`) describes the project, so an experiment can be shown honestly as an experiment.
- Missing translations do not produce fake alternates or silently translated narratives.
- `frontend/content/archive/old-portfolio` holds the old site's portfolio files in their old format. They aren't loaded. Rewrite one in the current format and move it to `content/portfolio` to show it.

Use `frontend/content/templates/case-study.{en,ro}.mdx` as format examples.

## Appearance

Visitors choose light, dark, or system appearance with the header theme control. Scrolling does not change the theme. On mobile, identity, theme/language controls, and horizontal navigation sit above the page content; desktop retains its side rails.
