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
  design/               How the site looks. Imports content and renders it.
    App.jsx             MUI theme and routes (one route per page in content/navigation.js)
    components/         Layout (header, nav, page headings), RichText
    pages/              One component per page; no hard-coded text
    styles/             App.css, index.css
  index.jsx             Entry point
```

- In content text, wrap words in `**double asterisks**` to make them bold (rendered by `design/components/RichText.jsx`).
- Images and the résumé files live in `public/` and are referenced from content by path or file name.
- Adding a page: add it to `content/navigation.js`, create its component in `design/pages/`, and map its path in `pageComponents` in `design/App.jsx`.

## Application structure

```mermaid
flowchart TD
    HTML["index.html"] --> Root["DOM root"]
    Entry["src/index.jsx"] --> App["src/design/App.jsx"]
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
| `/about` | `About.jsx` | Personal introduction |
| `/experience` | `Experience.jsx` | Employment history |
| `/education` | `Education.jsx` | Degrees and thesis work |
| `/technical` | `TechnicalSkills.jsx` | Categorized skill chips |
| `/resume` | `Resume.jsx` | Embedded résumé PDF |
| `/contact` | `Contact.jsx` | MUI contact form and links |
| `/certifications` | `Certifications.jsx` | Professional certifications |
| Unknown route | `App` redirect | Redirects to `/about` |

## MUI usage

- `ThemeProvider` and `CssBaseline` define global light/dark palettes and typography.
- `Switch`, `Tooltip`, `Drawer`, `IconButton`, and `ListItemButton` provide theme and mobile navigation controls.
- `TextField`, `Button`, `Link`, `Paper`, and `Stack` provide contact UI.
- `Chip` components display technical skills.

Custom CSS controls fixed navigation, page layout, profile cards, safe areas, and responsive presentation.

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
- Emotion React and Styled
- Vite 5.4
- Vitest 2.1
- Testing Library
- jsdom

## Commands

```powershell
cd mywebpagefrontendreact/frontend
npm install
npm start
npm test
npm run build
npm run preview
```
