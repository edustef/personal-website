# Eduard Stefan — Personal Website

The source for [eduardstefan.dev](https://eduardstefan.dev), a bilingual (English and Romanian) portfolio built with Next.js.

The homepage is a short introduction followed by one gallery of case studies, plus an About page. Case studies are stored locally as MDX.

## Stack

- Next.js 16 and React 19
- TypeScript and Tailwind CSS 4
- `next-intl` for English and Romanian
- Local MDX content with `next-mdx-remote`
- PostHog analytics and Vercel Speed Insights
- Vercel deployment

## Getting started

Install the workspace dependencies:

```shell
npm install
```

Start the Next.js development server:

```shell
npm run dev:next
```

The site is available at [http://localhost:3000](http://localhost:3000).

## Content

Localized content lives in the frontend workspace:

- `frontend/content/portfolio/{locale}` — published case studies
- `frontend/content/drafts/case-studies/{locale}` — draft case studies (development preview only)
- `frontend/messages/{locale}.json` — interface copy

Supported locales are `en` and `ro`. See `docs/project/case-study-content.md` for the case-study format.

## Quality checks

```shell
npm run type-check
npm run check
npm run build:next
npm run test:portfolio --workspace=frontend
```

## Deployment

The production site is deployed through Vercel from the `frontend` workspace.
