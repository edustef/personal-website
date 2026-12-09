# Personal Website project

This directory is the durable source for project context and decisions. Live work is tracked in GitHub Issues.

## Current direction

Decided 18 October 2026, confirmed 6 December 2026: the site is a **personal portfolio**, not a service-sales site. The earlier Sanity-first positioning is dropped.

- Audience: employers, collaborators and clients.
- Homepage: a short introduction followed by one ordered gallery of case studies. Employment, independent, personal and experimental projects all share one story format. There's no fixed project count and no separate Work/Fun split.
- About is the other primary page: background, employment history and résumé download.
- English and Romanian only.
- Contact is by email and socials. Booking, the blog, the contact form, the Sanity service page, pricing, the ROI calculator and the retro easter egg are removed. Their old URLs redirect home (see `routes.md`).
- Design: the existing Precision Editorial system (typography, palette, themes, spacing, restrained motion).
- Claims need real evidence and permission. No invented or unsourced metrics.

Related docs:

- `routes.md`: route inventory, retired URLs and verification commands.
- `case-study-content.md`: case-study format and publication rules.
- `frontend/GLOSSARY.md`: shared terms.

## Code

`develop` is the source of truth for the portfolio. The `portfolio-first` branch was merged into it and deleted on 9 December 2026. Launching means merging `develop` into `main`, which Vercel deploys to production.

## Active work

### Launch path

- [#12 — Finish and publish the launch case studies and About content](https://github.com/edustef/personal-website/issues/12)
- [#46 — Remove the booking system and appointment management](https://github.com/edustef/personal-website/issues/46)
- [#47 — Remove the blog](https://github.com/edustef/personal-website/issues/47)
- [#48 — Finish removing Spanish locale files](https://github.com/edustef/personal-website/issues/48)
- [#49 — Delete dead code and unused packages from the old site](https://github.com/edustef/personal-website/issues/49)
- [#50 — Set up the résumé source and download](https://github.com/edustef/personal-website/issues/50)
- [#51 — Add CI checks for the website](https://github.com/edustef/personal-website/issues/51)
- [#52 — Pre-launch QA for the portfolio](https://github.com/edustef/personal-website/issues/52)
- [#53 — Launch the portfolio site](https://github.com/edustef/personal-website/issues/53)

### Also open

- [#14 — Collect client testimonials](https://github.com/edustef/personal-website/issues/14)
- [PR #9 — UI experiments lab with Magnetic Dock](https://github.com/edustef/personal-website/pull/9) and [#11 — reconcile it](https://github.com/edustef/personal-website/issues/11). Labs is a separate workstream. PR #9 changes shared navigation, locale messages and the sitemap, so it needs reconciling against the portfolio branch before it can merge.

## History

- **Linear (Sept–Dec 2026):** the portfolio rework was planned in the Linear project "Personal Website" with an approved spec. On 6 December 2026 its open issues were triaged into the GitHub issues above, and the Linear project was canceled. Linear is no longer used.
- **Notion (before Aug 2026):** the old backlog was migrated to GitHub. Small-business CRO tasks (CTA buttons, hero rewrite, why-me-vs-agency, lead magnet, generic blog posts) were dropped as off-direction.
- **Sanity positioning (Aug–Oct 2026):** superseded by the portfolio direction. Issues #10 and #13 were closed, and #12 was rewritten for the portfolio.

## Project workflow

- GitHub Issues hold executable work, context and acceptance criteria.
- Files under `docs/project/` hold durable context and decisions.
- Pull requests contain implementation and validation evidence.
- Don't create work in Linear or Notion.

## Release guardrails

- Don't reintroduce service-sales content or unsupported conversion claims.
- Don't merge Labs automatically.
- Run type-check, production build, `test:portfolio` and `test:routes` before merging.
- Keep client permissions and evidence for every published logo, quote, screenshot or metric.
