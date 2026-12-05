# Development Guide

The application is a static React portfolio built with Vite and MUI.

## Local setup

```powershell
cd C:\Users\pshiv\projects\mywebapp\mywebpagefrontendreact\frontend
npm install
npm start
```

Open:

```text
http://localhost:3000
```

For a physical phone, use the development machine's LAN IP and ensure Windows Firewall allows Vite.

## Routes

- `/about`
- `/experience`
- `/education`
- `/technical`
- `/certifications`
- `/resume`
- `/contact`

Unknown routes redirect to `/about`.

## Mobile verification

Test at least one Android and one iOS viewport:

- 320px width: prevent horizontal overflow
- 360–430px width: normal phone layout
- 768px width: tablet breakpoint
- Landscape orientation: fixed headers and résumé remain usable
- Touch targets: navigation, switch, links, and form controls
- Safe areas: portrait on a modern iPhone
- Résumé route: PDF renders (PDF.js), pager and download button work

## Build and test

| Command | Purpose |
|---|---|
| `npm test` | Run Vitest once |
| `npm run dev` | Start Vite on port 3000 |
| `npm run build` | Create `dist/` static assets |
| `npm run preview` | Preview the production build |

## Editing content

All text on the site lives in `src/content/` (profile, navigation, experience, education,
skills, certifications, résumé). Edit those files; the components in `src/design/` never
need to change for a wording update. Wrap words in `**double asterisks**` for bold.
`src/content/skills.js` is generated from the résumé by `sync_skills.py`, so change the
résumé (or the script's name maps) rather than editing it by hand.

## Publishing scripts

Python scripts in `mywebpagefrontendreact/frontend/scripts/` (Python 3.11+, no extra packages).
Run from the repository root, e.g. `python mywebpagefrontendreact\frontend\scripts\push_site.py`.

### `publish_resume.py` — publish the résumé

Converts the newest `.docx` in `public/Resume/word/` to PDF (needs Microsoft Word), writes it
to `public/Resume/pdf/`, points `src/content/resume.js` at it with a content-hash version
(`…pdf?v=1a2b3c4d`, so Cloudflare's 4-hour cache never serves an old copy), builds, commits
only the résumé files, pushes, and waits until the live site serves the new PDF.

| Option | Effect |
|---|---|
| `"path\to\file.docx"` | Publish a specific file instead of the newest |
| `--no-push` | Convert and update locally only |
| `--force` | Redo even if the `.docx` hasn't changed |
| `--watch` | Keep running; publish whenever a `.docx` is added or saved |

### `sync_skills.py` — update Technical Skills from the résumé

Reads the résumé's TECHNICAL SKILLS section (`Label: item, item, …` lines, ending at a blank
line or the next heading), lists what would change on the live page compared with the last
commit, asks for confirmation, then rewrites `src/content/skills.js`, builds, commits that
file and pushes. Short résumé labels are mapped to site names (`GraphDB` → `Graph Databases`)
and spellings fixed (`Typescript` → `TypeScript`) via `GROUP_NAMES` / `ITEM_NAMES` at the top
of the script; commas inside parentheses don't split items.

| Option | Effect |
|---|---|
| `--dry-run` | Only show what would change |
| `--no-push` | Update and build locally only |
| `--yes` | Push without asking |

### `push_site.py` — push everything

Lists all changed files, refuses likely secrets (`.env`, keys, credentials) and files over
25 MB, runs `npm run build` and `npm test`, asks for a commit message and confirmation,
commits everything, pushes, and waits until pshivak.com serves exactly the version it built.

| Option | Effect |
|---|---|
| `-m "message"` | Commit message (otherwise asked, with a suggestion) |
| `--yes` | Don't ask for confirmation |
| `--no-wait` | Don't wait for the deploy |

## Deployment

- Hosted on Cloudflare Pages; every push to `master` builds and deploys to https://pshivak.com
  (how it works, with diagrams: [deployment.md](deployment.md)).
- With no `404.html` in the output, Cloudflare Pages serves `index.html` for unknown paths,
  so direct links to portfolio routes work.
- The contact form is handled by Formspree and does not require a local backend.
- Cloudflare's bot protection returns 403 to Python's default user agent; the scripts send a
  browser user agent when checking the live site.
- Keep `node_modules` and `dist` as generated directories.
