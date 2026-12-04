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
- PDF route: browser download/view fallback

## Build and test

| Command | Purpose |
|---|---|
| `npm test` | Run Vitest once |
| `npm run dev` | Start Vite on port 3000 |
| `npm run build` | Create `dist/` static assets |
| `npm run preview` | Preview the production build |

## Deployment

- Deploy `dist/` to any static web host.
- Configure SPA fallback routing so direct requests to portfolio routes load `index.html`.
- The contact form is handled by Formspree and does not require a local backend.
- Keep `node_modules` and `dist` as generated directories.
