# React Frontend

The React application is a static portfolio frontend built with Vite, React Router, MUI, and custom responsive CSS.

## Folder structure: content vs. design

`src/` is split so that what the site **says** is separate from how it **looks**.

```
src/
  content/              What the site says. Plain data, no code: edit these to update the site.
    profile.js          Header name, About intro, photo, contact details, social links
    navigation.js       Page list, menu labels, page headings, home page
    experience.js       Jobs
    education.js        Degrees
    skills.js           Technical skill groups (generated from the résumé by scripts/sync_skills.py)
    certifications.js   Certifications page intro, certifications, awards
    resume.js           Which PDF the Resume page shows (updated by scripts/publish_resume.py)
    seo.js              Search/link-preview text: site address, descriptions, person details
    faq.js              Q&A for AI assistants, published only in llms.txt (pulls facts from the other files)
  design/               How the site looks. Imports content and renders it.
    App.jsx             MUI theme and routes (one route per page in content/navigation.js)
    components/         Layout (header, nav, page headings, privacy footer), RichText,
                        WorldMap and VisitorMap (stats page maps, lazy-loaded)
    pages/              One component per page; no hard-coded text
    styles/             App.css, index.css
    seo.js              Builds each page's <head> tags and Schema.org JSON-LD from content
  index.jsx             Browser entry point
  entry-server.jsx      Build-time entry used to prerender pages (not shipped to browsers)
functions/
  _middleware.js        Records visitor details (no IPs or cookies) on each page load
  api/stats.js          Cloudflare Pages Function behind the private /stats page (docs/stats-page.md)
```

- In content text, wrap words in `**double asterisks**` to make them bold (rendered by `design/components/RichText.jsx`).
- Images and the résumé files live in `public/` and are referenced from content by path or file name.
- Adding a page: add it to `content/navigation.js`, create its component in `design/pages/`, and map its path in `pageComponents` in `design/App.jsx`. Optionally add a description in `content/seo.js`. The page is prerendered and added to the sitemap automatically.

## Application structure

```mermaid
flowchart TD
    HTML["index.html / page.html"] --> Root["DOM root"]
    Entry["src/index.jsx<br/>(browser)"] --> App["src/design/App.jsx"]
    Server["src/entry-server.jsx<br/>(build-time prerender)"] --> App
    App --> Theme["MUI ThemeProvider"]
    Theme --> Router["BrowserRouter"]
    Router --> Layout["src/design/components/Layout.jsx"]
    Layout --> Pages["src/design/pages/*.jsx"]
    Content["src/content/*.js"] -.->|imported by| Layout
    Content -.->|imported by| Pages
```

## Routing

React Router 6 provides client-side navigation.

| Route | Page | Purpose |
|---|---|---|
| `/` | `App` redirect | Redirects to `/about` |
| `/about` | `About.jsx` | Name · title · location line, personal introduction, and photo |
| `/experience` | `Experience.jsx` | Employment history |
| `/education` | `Education.jsx` | Degrees and thesis work |
| `/technical` | `TechnicalSkills.jsx` | Categorized skill chips |
| `/resume` | `Resume.jsx` | Résumé PDF rendered with react-pdf, one page at a time, with download button |
| `/contact` | `Contact.jsx` | Contact details, Formspree form, and GitHub/LinkedIn/Website buttons |
| `/certifications` | `Certifications.jsx` | Certifications and awards |
| `/stats` | `Stats.jsx` | Private visitor stats (not in the menu; Cloudflare Access) — see [stats-page.md](stats-page.md) |
| Unknown route | `App` redirect | Redirects to `/about` |

## MUI usage

- `ThemeProvider` and `CssBaseline` define global light/dark palettes and typography.
- `Switch`, `Tooltip`, `Drawer`, `IconButton`, and `ListItemButton` provide theme and mobile navigation controls.
- `TextField`, `Button`, `Link`, `Paper`, and `Stack` provide contact UI.
- `Chip` components display technical skills.
- `Card` and `Grid` lay out certifications and awards.
- `@mui/icons-material` outlined icons on the Contact page and the résumé download button.

Custom CSS controls fixed navigation, page layout, profile cards, safe areas, and responsive presentation.

## Prerendering (SEO)

`npm run build` runs three steps:

1. `vite build`: the normal browser bundle in `dist/`.
2. `vite build --ssr src/entry-server.jsx --outDir dist-ssr`: a Node version of the app.
3. `node scripts/prerender.mjs`: renders every page in `content/navigation.js` (with its MUI
   styles) into `dist/<page>.html`, writes the home page to `dist/index.html`, generates
   `dist/sitemap.xml`, `dist/llms.txt` and `dist/_routes.json` (which URLs run Pages
   Functions: the pages and `/api/*`), and deletes `dist-ssr/`.

The prerendered HTML includes the page content, title, description, canonical URL, Open Graph /
Twitter tags and JSON-LD, so crawlers don't need JavaScript. In the browser `index.jsx` renders
the app as before. Code must therefore run in Node at build time: guard browser-only APIs
(`window`, `localStorage`, `document`) or use them inside `useEffect`. The Resume page's PDF
viewer is browser-only, so it loads on demand and the prerender uses `pages/ResumeStatic.jsx`.

## Vite configuration

`vite.config.js` configures:

- `@vitejs/plugin-react`
- Development server port `3000`
- Vitest with the `jsdom` environment

No API proxy or backend service is configured.

## Dependencies

- React 18.3.1
- React DOM 18.3.1
- React Router DOM 6.30.6
- MUI Material 9.6
- MUI Icons 9.6
- react-pdf 9.2 (PDF.js) for the résumé viewer
- Emotion React and Styled (plus `@emotion/server` and `@emotion/cache`, build-time only, for prerendered styles)
- d3-geo, topojson-client, world-atlas and us-atlas for the stats page maps (loaded only on `/stats`)
- Vite 5.4
- Vitest 2.1
- Testing Library
- jsdom

## Publishing

See [development-guide.md](development-guide.md#publishing-scripts) for `publish_resume.py`,
`sync_skills.py` and `push_site.py`.

## Commands

```powershell
cd mywebpagefrontendreact/frontend
npm install
npm start
npm test
npm run build
npm run preview
```
