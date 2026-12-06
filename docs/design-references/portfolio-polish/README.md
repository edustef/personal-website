# Portfolio polish — December 2026

Goal: keep the minimal portfolio structure and raise the level of detail.

## Choices (picked by Eduard in `options.html`)

| Area | Choice |
| --- | --- |
| Accent | **Oxblood**: `#9e2f1f` on light (6.9:1), `#f19378` on dark (7.5:1). Replaces `#ff7600`, which was 2.5:1 on paper. |
| Dark theme | **Warm graphite**: `#1c1b19` / `#242320` / `#2a2926`, text `#ecebe6`, muted `#a9a69d`. Replaces brown-black `#140700` with grey cards. |
| Cursor | **Blend dot**, pinned to the pointer with no smoothing. Grows on links, becomes a "View" / "Vezi" disc on case-study cards. |
| Shader | **Paper grain** (static, no JS) + **image hover lens** (WebGL, on hover only). |

Also asked for during the work: much more space above the intro, and illustrative placeholder art for draft case studies instead of text boxes.

## What changed

- Tokens in `frontend/app/globals.css`: palette, type scale (`text-display` … `text-label`, each with line-height and tracking), spacing (`page-top`, `block`, `gallery-row`, `stack-*`), `max-w-measure`, `ease-out-expo`.
- Homepage, About, case study, privacy, 404, footer and the rails use the tokens instead of one-off sizes.
- Privacy page no longer uses `prose-invert` (light text on light paper) or a rounded card.
- About experience rows align on a fixed column grid.
- Mobile content inset now matches the header (1.25rem).
- `DESIGN.md` rewritten for the current portfolio system.

## Files here

- `before/`: the site before this work.
- `after/`: the result (light and dark, mobile EN/RO, lens on a real PNG).
- `options.html`: the option configurator. Serve this folder and open it, e.g. `python3 -m http.server 3012`.
- `placeholder-generator.html`: draws the draft placeholder art in `frontend/assets/projects/drafts/`.
- `mobile.html`: side-by-side 390px iframes of the dev server on :3002.
