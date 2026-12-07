# Architecture Overview

The repository is a React-only portfolio application. Portfolio content is static, and no backend service is required.

```mermaid
flowchart LR
    Browser[Browser] -->|localhost:3000| React[React 18 + MUI portfolio SPA]
    React --> Routes[Portfolio routes]
    Routes --> About["/about"]
    Routes --> Experience["/experience"]
    Routes --> Education["/education"]
    Routes --> Technical["/technical"]
    Routes --> Resume["/resume"]
    Routes --> Contact["/contact"]
    Routes --> Certifications["/certifications"]
```

## Repository projects

| Project | Technology | Purpose | Development address |
|---|---|---|---|
| `mywebpagefrontendreact/frontend` | React 18, React Router 6, Vite, MUI | Static portfolio frontend | `http://localhost:3000` |

## React portfolio routes

```mermaid
flowchart TD
    Root["/"] -->|redirect| About["/about"]
    Router["BrowserRouter"] --> About
    Router --> Experience["/experience"]
    Router --> Education["/education"]
    Router --> Technical["/technical"]
    Router --> Resume["/resume"]
    Router --> Contact["/contact"]
    Router --> Certifications["/certifications"]
    Router --> Unknown["Unknown route"] -->|redirect| About
```

All portfolio pages use the shared `Layout` component, which provides navigation, page headings, mobile drawer behavior, and persistent light/dark theme state (dark by default).

Site text and data live in `src/content/`; components in `src/design/` import and display it. See [react-frontend.md](react-frontend.md#folder-structure-content-vs-design).

MUI is used for:

- `ThemeProvider`, `CssBaseline`, and `createTheme`
- `Switch`, `Tooltip`, `Drawer`, and `IconButton`
- `TextField`, `Button`, `Link`, `Paper`, and `Stack`
- `Chip` components for technical skills

## Build boundaries

```mermaid
flowchart TD
    Root[Repository root]
    Root --> React[mywebpagefrontendreact/frontend]
    React --> npm[npm scripts]
    npm --> Vite["vite build<br/>(browser bundle)"]
    npm --> SSR["vite build --ssr<br/>(dist-ssr, temporary)"]
    SSR --> Pre["scripts/prerender.mjs"]
    Vite --> Dist[dist static assets]
    Pre -->|"page.html files, sitemap.xml"| Dist
```

## Portfolio assets

React public storage includes:

- `public/images` for profile and company/education images (shown uncropped on cards)
- Favicon set (`favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`, `logo192.png`, `logo512.png`): gold PSK monogram
- `public/Resume/pdf/P SHIVA KUMAR_RESUME 2027.pdf`
- `public/Resume/word/P SHIVA KUMAR_RESUME 2027.docx`
- `public/robots.txt` (allows all crawlers, points to the sitemap); `sitemap.xml` and `llms.txt` are generated at build time
- Poppins and Orbitron web fonts
- React-controlled theme state using `localStorage`

## Generated artifacts

- `mywebpagefrontendreact/frontend/dist` contains production Vite output, including prerendered `<page>.html` files and `sitemap.xml`.
- `mywebpagefrontendreact/frontend/dist-ssr` is a temporary build-time copy of the app, deleted after prerendering.
- `mywebpagefrontendreact/frontend/node_modules` contains installed dependencies.

Generated directories should not be treated as source architecture.

## Deployment

The portfolio is deployed as static files to Cloudflare Pages at https://pshivak.com:

```mermaid
flowchart LR
    Word["Résumé .docx"] -->|publish_resume.py / sync_skills.py| Source[React source]
    Source -->|git push to master| GitHub[GitHub shiwhoa/mywebapp]
    GitHub -->|npm run build| Pages[Cloudflare Pages]
    Pages --> Domain["pshivak.com / www.pshivak.com"]
    Domain --> Browser[Desktop or mobile browser]
    Pages -.->|Pages Functions| Stats["Private /stats page<br/>(Cloudflare Access)"]
```

- Each portfolio URL is served from its prerendered HTML file, so crawlers and link previews see full content without JavaScript; unknown paths fall back to `index.html`.
- Full details of the GitHub → Cloudflare pipeline, caching and troubleshooting: [deployment.md](deployment.md).
- The résumé is rendered in the page with PDF.js (react-pdf), so it displays even where the browser's PDF viewer is off.
- Formspree handles the contact form without a local backend.
- Two small Cloudflare Pages Functions power the private stats page: a visit logger (no IPs or cookies) and the stats API. See [stats-page.md](stats-page.md).
- Below `1100px` wide the top navigation is replaced by a menu button that opens an MUI drawer.
- Safe-area and dynamic viewport CSS support modern Android and iOS browsers.
