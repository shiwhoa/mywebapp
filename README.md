# P Shiva Kumar Portfolio

A responsive React portfolio for P Shiva Kumar, built with Vite, React Router, MUI, and custom CSS.

## Project Structure

- `mywebpagefrontendreact/frontend` — React/Vite portfolio application
  - `src/content/` — all site text and data (edit these to change what the site says)
  - `src/design/` — components, pages and styles that display the content
  - `scripts/` — Python scripts for publishing (see below)
- `docs` — Architecture, development guide and changelog

Live site: https://pshivak.com (also https://www.pshivak.com).

## Updating the live site

Run these from the repository root. Each one builds the site, then commits and pushes
(`sync_skills.py` and `push_site.py` show the changes and ask first); Cloudflare Pages
redeploys pshivak.com in 1–3 minutes.

| Task | Command |
|---|---|
| Publish a new or edited résumé (Word → PDF → Resume page) | `python mywebpagefrontendreact\frontend\scripts\publish_resume.py` |
| Update the Technical Skills page from the résumé | `python mywebpagefrontendreact\frontend\scripts\sync_skills.py` |
| Push any other changes (build, test, commit, push, wait for deploy) | `python mywebpagefrontendreact\frontend\scripts\push_site.py` |

Details and options: [docs/development-guide.md](docs/development-guide.md#publishing-scripts).

## Local Development

```powershell
cd mywebpagefrontendreact/frontend
npm install
npm start
```

Open `http://localhost:3000`.

## Production Build

```powershell
npm run build
npm run preview
```

The production output is written to `dist/`. The build also prerenders every page to
`dist/<page>.html` and generates `dist/sitemap.xml`, so search engines see full content
(see [docs/react-frontend.md](docs/react-frontend.md#prerendering-seo)).

## Visitor stats

Private visitor statistics at https://pshivak.com/stats, behind Cloudflare Access so only you
can open it:

- **Traffic** (Cloudflare Web Analytics): visits and page views over time, a world map and list
  of countries, referrers, pages, devices, browsers, operating systems, and page-load
  performance (Core Web Vitals).
- **Who's visiting** (recorded by the site, no IPs or cookies): a dot map of visit locations
  (city / postal area), networks or companies (e.g. a recruiter's office network), cities,
  tagged links such as `https://pshivak.com/?ref=acme`, and a table of recent visits.

Setup, privacy details and troubleshooting: [docs/stats-page.md](docs/stats-page.md).

## Search engines (SEO)

- Search/link-preview text (descriptions, job title, topics) lives in
  `mywebpagefrontendreact/frontend/src/content/seo.js`.
- `robots.txt` allows all crawlers and points to `https://pshivak.com/sitemap.xml`.
- AI search: `https://pshivak.com/llms.txt` (generated), a plain-text profile summary with Q&A
  from `src/content/faq.js` (not shown on the site).
- What's in place, the remaining one-time steps (Google Search Console, Bing, profile consistency)
  and how to check progress: [docs/development-guide.md](docs/development-guide.md#search-engine-setup).

## Tests

```powershell
npm test
```

## Deployment

The site is hosted on Cloudflare Pages (project `mywebapp`), connected to this GitHub
repository. Every push to `master` triggers a build and deploy to `pshivak.com`.

Cloudflare Pages settings:

- Framework preset: Vite
- Root directory: `mywebpagefrontendreact/frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `NODE_VERSION=22`
- Custom domains: `pshivak.com`, `www.pshivak.com`

How GitHub and Cloudflare work together (with diagrams): [docs/deployment.md](docs/deployment.md).
