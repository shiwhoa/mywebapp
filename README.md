# P. Shiva Kumar Portfolio

A responsive React portfolio for P. Shiva Kumar, built with Vite, React Router, MUI, and custom CSS.

## Project Structure

- `mywebpagefrontendreact/frontend` — React/Vite portfolio application
- `docs` — Architecture and changelog documentation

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

This repository is prepared for deployment through Cloudflare Pages or another static host.

Cloudflare Pages settings:

- Framework preset: Vite
- Root directory: `mywebpagefrontendreact/frontend`
- Build command: `npm run build`
- Output directory: `dist`
