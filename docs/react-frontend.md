# React Frontend

The React application is a static portfolio frontend built with Vite, React Router, MUI, and custom responsive CSS.

## Application structure

```mermaid
flowchart TD
    HTML["index.html"] --> Root["DOM root"]
    Entry["src/index.jsx"] --> App["src/App.jsx"]
    App --> Theme["MUI ThemeProvider"]
    Theme --> Router["BrowserRouter"]
    Router --> Layout["src/components/Layout.jsx"]
    Layout --> About["src/pages/About.jsx"]
    Layout --> Experience["src/pages/Experience.jsx"]
    Layout --> Education["src/pages/Education.jsx"]
    Layout --> Technical["src/pages/TechnicalSkills.jsx"]
    Layout --> Resume["src/pages/Resume.jsx"]
    Layout --> Contact["src/pages/Contact.jsx"]
    Layout --> Certifications["src/pages/Certifications.jsx"]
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
