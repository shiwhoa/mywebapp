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
| `npm run build` | Create `dist/`: browser bundle, a prerendered HTML file per page, `sitemap.xml`, `llms.txt` and `_routes.json` |
| `npm run preview` | Preview the production build |

## Editing content

All text on the site lives in `src/content/` (profile, navigation, experience, education,
skills, certifications, résumé). Edit those files; the components in `src/design/` never
need to change for a wording update. Wrap words in `**double asterisks**` for bold.
`src/content/skills.js` is generated from the résumé by `sync_skills.py`, so change the
résumé (or the script's name maps) rather than editing it by hand.

`src/content/seo.js` holds the text search engines and link previews use: the site address,
default and per-page descriptions (about 150 characters each), job title and topics. It is
not shown on the pages.

`src/content/faq.js` holds questions and answers about you for AI assistants. They are not shown
on the site; they are published only in `llms.txt`, in third person so AI tools can quote them.
Answers about the current job, degrees, certifications and location are filled in from the other
content files. (Q&A structured data isn't used: Google requires it to match visible page content.)

A new page added to `src/content/navigation.js` is prerendered and added to the sitemap
automatically on the next build.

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
- Each page is served from its prerendered file (`/experience` → `experience.html`); unknown
  paths fall back to `index.html` (there is no `404.html`) and redirect to `/about`.
- The contact form is handled by Formspree and does not require a local backend.
- Cloudflare's bot protection returns 403 to Python's default user agent; the scripts send a
  browser user agent when checking the live site.
- Keep `node_modules`, `dist` and `dist-ssr` (temporary, deleted after each build) as generated directories.

## Search engine setup

How the site is set up to be found by search engines (SEO), AI-generated answers (GEO) and
answer engines (AEO), what is left to do outside the site, and how to check progress.
None of this guarantees ranking or appearing in AI answers.

### Done in the site (automatic on every build)

| Area | What's in place | Where it comes from |
|---|---|---|
| SEO | Prerendered HTML per page, readable without JavaScript | `npm run build` → `scripts/prerender.mjs` |
| SEO | Per-page title, description, canonical URL (`https://pshivak.com/...`) | `src/content/seo.js`, `src/design/seo.js` |
| SEO | Link previews (Open Graph, Twitter Card) with profile photo | `src/content/seo.js` |
| SEO | `robots.txt` (all crawlers allowed) and generated `sitemap.xml` | `public/robots.txt`, prerender |
| SEO / GEO | Schema.org JSON-LD: `WebSite`, `Person` (job, employer, education, certifications, location, GitHub/LinkedIn), `ProfilePage` | `src/design/seo.js`, built from `src/content/` |
| GEO / AEO | `https://pshivak.com/llms.txt`: plain-text summary of the whole profile plus third-person Q&A, for AI assistants ([llmstxt.org](https://llmstxt.org)) | Generated by prerender; Q&A from `src/content/faq.js` |
| GEO | Name · title · location line above the About greeting | `about.tagline` in `src/content/profile.js` |

AI crawlers (GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot) usually don't run JavaScript, so
the prerendered pages and `llms.txt` are what they read.

### To do outside the site (one time)

- [ ] **Google Search Console** (search.google.com/search-console): Add property → **Domain** →
      `pshivak.com`. Add the TXT record Google shows in Cloudflare → DNS, then verify. Under
      **Sitemaps**, submit `https://pshivak.com/sitemap.xml`. Optionally use **URL Inspection** on
      `https://pshivak.com/about` → Request indexing.
- [ ] **Bing Webmaster Tools** (bing.com/webmasters): Import from Google Search Console. Bing's
      index also feeds ChatGPT search and other AI tools.
- [ ] **Cloudflare → AI Crawl Control / Security → Bots:** keep search and AI-search crawlers
      (Googlebot, Bingbot, OAI-SearchBot) allowed; don't enable "Block AI bots".
- [ ] **Consistent profiles:** use the same name, title and location as the site on LinkedIn,
      GitHub and elsewhere, and add `https://pshivak.com` as the website on each. AI tools trust
      facts that agree across sources.

### Ongoing

- **Links to the site** (LinkedIn, GitHub, company or conference pages, articles) build credibility;
  this is the main ranking factor that can't be changed from inside the site.
- **Keep content current** with `publish_resume.py` and `sync_skills.py`; the sitemap date, JSON-LD,
  and `llms.txt` update automatically on each build.
- **Expect time:** indexing usually takes days to weeks after Search Console setup.

### Checking that it works

| Check | How |
|---|---|
| Crawlers see real content | `curl.exe -L https://pshivak.com/experience` shows your experience, not an empty `<div id="root">` |
| AI summary is published | `curl.exe https://pshivak.com/llms.txt` |
| Sitemap and robots | `https://pshivak.com/sitemap.xml`, `https://pshivak.com/robots.txt` |
| Structured data is valid | Google Rich Results Test (search.google.com/test/rich-results) or validator.schema.org with `https://pshivak.com/about` |
| Link previews | LinkedIn Post Inspector (linkedin.com/post-inspector) |
| Indexed by Google | Search `site:pshivak.com`; Search Console → Pages shows indexed pages and any problems |
| Indexed by Bing | Search `site:pshivak.com` on bing.com; Bing Webmaster Tools → Site Explorer |
| Appears in AI answers | Ask ChatGPT (with search), Perplexity or Copilot "Who is P Shiva Kumar, AI Architect in Houston?" |
