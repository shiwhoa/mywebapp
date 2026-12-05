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

The production output is written to `dist/`.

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
