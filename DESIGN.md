# Design System: Eduard Stefan — Portfolio

## Purpose

This is the visual and interaction system for the portfolio: the homepage (intro plus case-study gallery), About, case-study pages, privacy, 404, the side rails and the footer. It keeps the site simple and minimal, and puts the polish into detail: type, spacing, colour, and a few quiet interactions.

Order of authority when sources disagree:

1. The rendered site and its working components.
2. This `DESIGN.md`.
3. `frontend/app/globals.css` comments.
4. Reference material in `docs/design-references/` (`portfolio-polish/` holds the December 2026 option set and before/after screenshots; `homepage-precision-editorial/` is the older service-site concept and is historical).

## 1. Character

- Calm, exact, personal. An editorial page more than a product UI.
- Density low: one idea per block, generous space, no filler.
- Colour comes mostly from the work. The interface is paper, warm ink and one brick-red accent. Ink is never near-black.
- Motion is small and responsive. It confirms interaction; it never decorates.
- Square shapes. 0–2px radii for UI. No pills, glass or glow.

## 2. Colour

All colours are tokens in `globals.css`. Use semantic tokens (`background`, `foreground`, `muted`, `muted-foreground`, `border`, `primary`, `primary-text`, `ring`, `surface-raised`) in components. Do not hard-code hex values.

### Light — paper

| Role | Token | Value |
| --- | --- | --- |
| Background | `--background` | `#f8f8f7` |
| Raised surface | `--surface-raised` | `#ffffff` |
| Floating layer | `--surface-overlay`, `--border-overlay` | `#ffffff`, `#dddcd5` |
| Sunken / media well | `--muted` | `#f0efeb` |
| Rule | `--border` | `#dddcd5` |
| Text | `--foreground` | warm ink `#2a2521` (14.3:1) |
| Secondary text | `--muted-foreground` | `#5e5855` (6.6:1) |
| Accent (text and fill) | `--primary`, `--primary-text` | brick `#c0391b` (5.1:1) |
| Text on accent fill | `--primary-foreground` | `#ffffff` (5.5:1) |

### Dark — warm graphite

| Role | Token | Value |
| --- | --- | --- |
| Background | `--background` | `#1c1b19` |
| Raised surface | `--surface-raised`, `--card` | `#242320` |
| Floating layer | `--surface-overlay`, `--border-overlay` | `#2a2926`, `#4a4843` |
| Sunken / media well | `--muted` | `#2a2926` |
| Rule | `--border` | `#3a3834` |
| Input rule | `--input` | `#4a4843` |
| Text | `--foreground` | `#ecebe6` (14.4:1) |
| Secondary text | `--muted-foreground` | `#a9a69d` (7.1:1) |
| Accent (text and fill) | `--primary`, `--primary-text` | `#f19378` (7.5:1) |
| Text on accent fill | `--primary-foreground` | `#1c1b19` |

Dark mode is lifted, not black: three warm steps (background → raised → sunken) with the same undertone. Never use pure black or a cool grey surface.

### Rules

- One accent. It marks the active nav item, link hover, focus rings, the privacy note rule and the cookie banner's top rule. The light value is bright enough to read as colour next to ink, not as a second dark tone.
- Accent text always uses `text-primary-text`; both theme values pass WCAG AA for body text.
- Do not encode meaning by colour alone: active nav also has a marker, links also underline.
- No gradients in the interface. Gradients only appear inside project imagery.

## 3. Typography

Families:

- **Display:** Cardo 400 (`font-display`). Page titles and case-study section titles (`h1`, `h2` in `main`).
- **Text:** Manrope 400–600. Everything else, including card titles (`h3`).
- **Labels:** DM Mono 400–500, uppercase, for orientation labels and years.

### Scale

Each step is a Tailwind theme variable with its own line-height and letter-spacing. Use the utility (`text-display`, `text-lead`, …) rather than raw sizes.

| Utility | Size | Line-height | Tracking | Use |
| --- | --- | --- | --- | --- |
| `text-display` | `clamp(2.25rem, 1.5rem + 2.6vw, 3.75rem)` | 1.06 | −0.025em | Page title (h1) |
| `text-title` | `clamp(1.75rem, 1.35rem + 1.4vw, 2.5rem)` | 1.1 | −0.02em | Case-study section title |
| `text-heading` | `clamp(1.375rem, 1.2rem + 0.6vw, 1.75rem)` | 1.2 | −0.015em | Legal headings, footer email |
| `text-lead` | 1.125rem | 1.7 | −0.005em | Intro paragraphs, company names |
| `text-body` | 1rem | 1.65 | 0 | Running text, card captions |
| `text-small` | 0.875rem | 1.55 | +0.003em | Meta, nav, definition values |
| `text-caption` | 0.75rem | 1.45 | +0.01em | Field labels, badges, legal footer |
| `text-label` | 0.6875rem | 1.3 | +0.1em | Mono uppercase labels (`.editorial-label`) |

Tracking tightens as size grows and opens as size shrinks; uppercase mono is the widest.

Hierarchy is size first, then colour: titles use `foreground`; supporting copy uses `muted-foreground`. Medium or semibold weight is for the name in the rail and for actions only.

- `text-balance` on titles, `text-pretty` on long paragraphs.
- Body copy is capped at `max-w-measure` (40rem, about 65 characters).
- Never clip or line-clamp translated text.

## 4. Space and layout

### Tokens

| Utility suffix | Value | Use |
| --- | --- | --- |
| `page-top` | `clamp(7rem, 2rem + 13vw, 16rem)` | Space above every page's first title |
| `block` | `clamp(4rem, 2.5rem + 4vw, 6.5rem)` | Between major blocks; bottom of a page |
| `gallery-row` | `clamp(3rem, 2rem + 2vw, 4.5rem)` | Between gallery rows |
| `stack-lg` | 2.5rem | Title → body, body → action |
| `stack` | 1.5rem | Between related paragraphs or fields |
| `stack-sm` | 0.75rem | Heading → its paragraph |

Use them as Tailwind spacing (`pt-page-top`, `mt-block`, `gap-stack`, …). Smaller one-off gaps (`mt-1`, `gap-x-3`) are fine inside a single component.

### Frame

- Desktop: fixed transparent side rails (`--portfolio-rail-width`, `clamp(14rem, 20vw, 22rem)`) hold the name, primary nav and case-study contents on the left, language and theme on the right. Content sits between them in `.editorial-shell`. The rails are `pointer-events: none` (only their contents take clicks) so they never block the footer.
- ≤1024px: rails collapse into a single top bar; content and header share a 1.25rem inset.
- The layout fills at least the viewport so short pages (404) keep the footer and paper grain consistent.
- Gallery: one column below 1025px, two columns above; 1.5:1 media wells.

## 5. Components

- **Nav link** (`.portfolio-nav-link`): `text-small`, muted; hover → foreground; active → `primary-text` with a 5px square marker.
- **Inline link** (`.inline-link`): for links inside sentences. Underline draws in from the left (350ms, `ease-out-expo`), colour shifts to `primary-text`.
- **Standalone links** (résumé, back to case studies) are `.inline-link .inline-link-ruled` text in `text-small`: a faint resting rule, the accent line draws over it on hover. No boxed or ruled buttons.
- **More case studies**: at the end of every case study, under a rule and an `.editorial-label`, the next two stories (wrapping) as full gallery cards (`CaseStudyCard`), two columns on desktop.
- **Case-study card**: media well (`bg-muted`) + caption row (title, lifecycle and year). The whole card is one link with `data-cursor="view"`.
- **About**: no eyebrow, no visible title (an `sr-only` h1), no portrait. It opens straight on the intro paragraph.
- **Definition list**: `text-caption` muted term above a `text-small` value, separated from the title by one rule.
- **Footer**: email in `text-heading` as an inline link; résumé and socials in `text-small`; legal row in `text-caption`.
- **Focus**: 2px `ring` (accent) outline, 4–8px offset, on every interactive element.

## 6. Imagery

- Real project screenshots use `next/image` with blur placeholders and realistic `sizes`.
- Case studies without their own media use generated placeholder art (`frontend/assets/projects/placeholders/`, generated by `docs/design-references/portfolio-polish/placeholder-generator.html`). Placeholders carry empty alt text.
- Images are `object-cover object-top` in gallery wells so the top of an interface stays visible.

## 7. Detail layer

These are the three deliberate "polish" effects. Each degrades to nothing.

### Paper grain

A static SVG noise tile painted into the `body` background (multiply-dark on light, faint white on dark). No JavaScript, no GPU work, nothing moves. Media and surfaces sit above it untouched. Removed in print.

### Blend cursor

`components/portfolio/blend-cursor.tsx`. A 10px white disc with `mix-blend-mode: difference` replaces the system cursor.

- Position is written directly from `pointermove` with no easing, so it never lags. Only its size animates (320ms, `ease-out-expo`).
- Grows to 36px on links and buttons; becomes an 88px disc with a localized mono label ("View" / "Vezi") on `[data-cursor="view"]`; shrinks slightly while pressed; hides over text inputs so the I-beam shows.
- Only on `(hover: hover) and (pointer: fine)` with a mouse. Touch, pen and keyboard users keep native behaviour. The native cursor is hidden only after the first mouse move, so without JavaScript nothing changes.
- Reduced motion removes the size transitions.

### Image lens

`components/portfolio/lens-image.tsx`. On hover, a case-study image bends slightly around the pointer with a faint chromatic split (WebGL fragment shader).

- WebGL starts on first hover and only renders while the effect is easing; when idle the canvas is hidden and the plain `<img>` shows. It uses the already-loaded image, so it works for any same-origin PNG, JPEG or WebP.
- Off on touch and with reduced motion. Without WebGL it falls back to a 2.5% scale (motion permitted) or nothing.

## 8. Motion

- Hover feedback ~200ms; underline draws and cursor size 320–350ms; reveals ~550ms.
- Ease: `ease-out-expo` = `cubic-bezier(0.16, 1, 0.3, 1)`.
- Animate transform and opacity only. No layout animation, no perpetual animation.
- `prefers-reduced-motion: reduce` removes transitions globally, disables the lens and the hover scale, and keeps the cursor static apart from following the pointer.
- Theme switches suppress transitions (`html.theme-changing`) to avoid flashes.

## 9. Responsive and localisation

- Check 390px, ~900px, 1024–1280px and 1440px.
- English and Romanian are equal layouts. Romanian strings run longer; never clip them.
- No horizontal overflow: `document.documentElement.scrollWidth === window.innerWidth`.
- Touch targets at least 44px.

## 10. Accessibility

- Semantic landmarks, ordered headings, real links and buttons, skip link.
- Visible accent focus ring everywhere.
- Contrast checked in both themes (see section 2).
- Decorative media and effects are `aria-hidden`; the cursor never carries information that isn't also in the markup.

## 11. Implementation map

- Tokens and shared classes: `frontend/app/globals.css` (`:root`, `.dark`, `@theme`, the "Polish layer" section).
- Layout and rails: `app/[locale]/(website)/layout.tsx`, `components/header.tsx`, `components/header.module.css`.
- Gallery: `components/portfolio/gallery.tsx`, cards in `components/portfolio/case-study-card.tsx`.
- Effects: `components/portfolio/blend-cursor.tsx`, `components/portfolio/lens-image.tsx`.
- Placeholder art: `lib/placeholder-images.ts`.

## 11a. Floating layers

The cookie banner is the only layer that floats over the page. It must read as on top, not as part of the page:

- `bg-surface-overlay`, `border-border-overlay` and `shadow-overlay` (a warm-ink shadow in light, a deep shadow on a lifted surface in dark). Still square (2px radius), no glass or glow.
- A 2px accent rule on its top edge.
- Entrance, once: when it opens on page load it waits ~600ms for the page to settle, rises 24px and fades in (450ms, `ease-out-expo`), then the accent rule draws in from the left (500ms). Reopened from "Manage cookies" it appears without the wait. Reduced motion shows it in place with no movement.

## 12. Banned patterns

- Arrows of any kind (↗ → ← or arrow icons) on links, buttons, cards or breadcrumbs.
- Generic card rows, pills, glassmorphism, glows, gradient text, decorative gradients.
- Additional accent colours, neon, or cool-grey dark surfaces.
- Trailing or lagging cursors, cursor trails, magnetic buttons.
- Continuous decorative animation or "scroll to explore" prompts.
- Scale hover on navigation or the logo.
- Unverified metrics, fake testimonials, stock imagery unrelated to the work.
- Clipped translated copy, tiny targets, invisible focus.

## 13. Acceptance checklist

- Only tokens: no raw hex, no arbitrary font sizes, no one-off section padding.
- Both themes pass contrast; accent text uses `text-primary-text`.
- EN and RO render completely at 390px and 1440px with no overflow.
- Keyboard focus visible and in order.
- Reduced motion: no lens, no hover scale, no cursor size animation.
- Touch: native cursor, no lens.
- `npm run type-check`, `npm run build` and `npm run test:portfolio` pass in `frontend`.
