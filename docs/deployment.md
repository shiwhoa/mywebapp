# Deployment: GitHub + Cloudflare Pages

The site has no server of its own. GitHub stores the code, Cloudflare Pages builds it and
serves the result to visitors from Cloudflare's global network at https://pshivak.com.
Pushing to the `master` branch is the only step needed to publish.

## The pieces

| Piece | What it is | Role |
|---|---|---|
| Local repo | `C:\Users\pshiv\projects\mywebapp` | Where changes are made (by hand or by the scripts) |
| GitHub | `github.com/shiwhoa/mywebapp`, branch `master` | Source of truth; every push notifies Cloudflare |
| Cloudflare GitHub app | "Cloudflare Workers and Pages", installed on the GitHub account | Gives Cloudflare permission to read the repo and post build status back to GitHub |
| Cloudflare Pages project | `mywebapp` | Clones the repo, runs the build, publishes `dist/` |
| Pages address | `mywebapp-77a.pages.dev` | Cloudflare's own address for the project; always serves the latest deploy |
| Custom domains | `pshivak.com`, `www.pshivak.com` | Point at the Pages project; DNS and HTTPS are handled by Cloudflare |
| Cloudflare edge cache | Cloudflare's data centers worldwide | Serves files to visitors from the nearest location |

```mermaid
flowchart LR
    Dev["Local repo<br/>(you / scripts)"] -->|git push master| GH["GitHub<br/>shiwhoa/mywebapp"]
    GH -->|"webhook via<br/>Cloudflare GitHub app"| CF["Cloudflare Pages<br/>project: mywebapp"]
    CF -->|"build status<br/>(check run)"| GH
    CF --> Deploy["Deployment<br/>(dist/ files)"]
    Deploy --> PagesDev["mywebapp-77a.pages.dev"]
    Deploy --> Domain["pshivak.com<br/>www.pshivak.com"]
    Domain --> Edge["Cloudflare edge cache"]
    Edge --> Visitor["Visitor's browser"]
```

## What happens on a push

```mermaid
sequenceDiagram
    autonumber
    participant You as You / script
    participant GH as GitHub
    participant CF as Cloudflare Pages
    participant Edge as Cloudflare edge
    participant V as Visitor

    You->>GH: git push (branch master)
    GH->>CF: Push event (via the Cloudflare GitHub app)
    CF->>GH: Check run "Cloudflare Pages" started
    CF->>CF: Clone repo, cd mywebpagefrontendreact/frontend
    CF->>CF: Install dependencies (Node 22), npm run build
    alt Build succeeds
        CF->>Edge: Publish dist/ as the new production deployment
        CF->>GH: Check run: success
        V->>Edge: GET https://pshivak.com/...
        Edge-->>V: New version
    else Build fails
        CF->>GH: Check run: failure (log in Cloudflare dashboard)
        Note over Edge,V: Visitors keep getting the previous deployment
    end
```

A deploy usually takes **1–3 minutes** from push to live. A failed build never takes the
site down: the last successful deployment keeps serving.

### Build settings (Cloudflare dashboard → Workers & Pages → mywebapp → Settings)

| Setting | Value |
|---|---|
| Production branch | `master` |
| Framework preset | Vite |
| Root directory | `mywebpagefrontendreact/frontend` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Environment variable | `NODE_VERSION=22` |

Pushes to other branches create **preview deployments** on their own `*.mywebapp-77a.pages.dev`
address (Cloudflare's default), without touching pshivak.com.

## How a request is served

```mermaid
flowchart TD
    Req["Browser requests pshivak.com/experience"] --> DNS["Cloudflare DNS<br/>pshivak.com → Pages project"]
    DNS --> Edge{"File in edge cache?"}
    Edge -->|yes| Serve["Serve cached copy"]
    Edge -->|no| Origin["Fetch from current Pages deployment"]
    Origin --> Match{"Path matches a file in dist/?"}
    Match -->|"/experience → experience.html"| Pre["Serve the prerendered page<br/>(full content in the HTML)"]
    Match -->|"assets, images, PDF"| File["Serve that file"]
    Match -->|"unknown path"| SPA["Serve index.html<br/>(single-page-app fallback)"]
    Pre --> React["React takes over in the browser"]
    SPA --> Router["React Router redirects to /about"]
```

- **Page routes** like `/experience` are served from prerendered files (`experience.html`)
  that `npm run build` creates, so search engines, AI crawlers and link previews see the
  full content without running JavaScript. In the browser React then takes over as usual.
  Unknown paths fall back to `index.html` (there is no `404.html`) and redirect to `/about`.
- **Search engines:** `robots.txt` allows all crawlers and points to `sitemap.xml` (generated
  at build time). Each page has its own title, description, canonical URL (`https://pshivak.com/...`),
  link-preview tags, and Schema.org JSON-LD (`Person`, `ProfilePage`); text lives in
  `src/content/seo.js`. `llms.txt` (generated) summarizes the
  profile in plain text for AI assistants.
- **JavaScript and CSS** are built with content hashes in their names (`assets/index-D0TEa16E.js`),
  so each deploy has new file names and can never be confused with an old cached copy.
- **Files in `public/`** (images, résumé PDF) keep the same names between deploys, and Cloudflare
  caches them for up to 4 hours. The résumé link therefore carries a content-hash version
  (`…RESUME 2027.pdf?v=ce5869e5`), set by `publish_resume.py`, so a new résumé gets a new URL.
  If you replace an image under the same file name, visitors may see the old one for a few hours;
  give the new image a new name to avoid that.

## Pages Functions

Files in `mywebpagefrontendreact/frontend/functions/` are deployed with the site as
Cloudflare Pages Functions (server-side code at the edge):

- `functions/api/stats.js` serves the private stats page; its settings (API token, Access
  details) are encrypted variables in the Pages project.
- `functions/_middleware.js` records visitor details (page, network/company, city, postal
  area, approximate coordinates, link tag) in a Workers Analytics Engine dataset through the
  `VISITS` binding. Analytics Engine must be enabled on the account, or the deploy's
  "publish Functions" step fails (the build itself succeeds).

`dist/_routes.json` (generated at build time) limits Functions to page URLs and `/api/*`, so
images, scripts and the résumé PDF are served as plain static files. See [stats-page.md](stats-page.md).

## How the scripts confirm a deploy

The scripts in `mywebpagefrontendreact/frontend/scripts/` push to GitHub and then poll the live site:

| Script | Confirms the deploy by |
|---|---|
| `push_site.py` | Waiting until pshivak.com's `index.html` references the same `assets/index-*.js` file the local build produced |
| `publish_resume.py` | Downloading the versioned résumé URL until its bytes match the local PDF |
| `sync_skills.py` | Doesn't wait; the page updates with the deploy 1–3 minutes later |

Cloudflare's bot protection returns **403 Forbidden** to Python's default user agent, so the
scripts identify as a browser when checking the site.

## Checking status and fixing problems

| Question | Where to look |
|---|---|
| Did the build start / pass? | GitHub → repo → the commit's ✓ / ✗ ("Cloudflare Pages" check), or `gh api repos/shiwhoa/mywebapp/commits/<sha>/check-runs` |
| Why did a build fail? | Cloudflare dashboard → Workers & Pages → mywebapp → Deployments → the failed deploy → build log |
| Is the new version live? | `mywebapp-77a.pages.dev` (no custom-domain cache) vs. `pshivak.com` |
| Roll back a bad deploy | Cloudflare dashboard → Deployments → an earlier deploy → "Rollback to this deployment"; or `git revert` and push |
| Old file still showing | Hard-refresh (Ctrl+F5); for `public/` files wait up to 4 hours or rename the file |

Common build failures are a missing dependency in `package.json` (works locally only because
it's in `node_modules`) and import paths whose capitalization differs from the file name
(Windows ignores case, Cloudflare's Linux build does not). Run `npm run build` locally first;
`push_site.py` does this automatically.
