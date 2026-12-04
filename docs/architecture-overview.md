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

All portfolio pages use the shared `Layout` component, which provides navigation, route titles, mobile drawer behavior, and persistent light/dark theme state.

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
    npm --> Vite[Vite build]
    Vite --> Dist[dist static assets]
```

## Portfolio assets

React public storage includes:

- `public/images` for profile and company/education images
- `public/Resume/pdf/P SHIVA KUMAR_RESUME 2027.pdf`
- `public/Resume/word/P SHIVA KUMAR_RESUME 2027.docx`
- Poppins and Orbitron web fonts
- React-controlled theme state using `localStorage`

## Generated artifacts

- `mywebpagefrontendreact/frontend/dist` contains production Vite output.
- `mywebpagefrontendreact/frontend/node_modules` contains installed dependencies.

Generated directories should not be treated as source architecture.

## Static deployment

The portfolio can be deployed as static files from `dist/`:

```mermaid
flowchart LR
    Source[React source] -->|npm run build| Dist[dist static assets]
    Dist --> Host[Static web host]
    Host --> Browser[Desktop or mobile browser]
```

- React Router requires SPA fallback routing for direct portfolio URLs.
- Formspree handles the contact form without a local backend.
- Mobile navigation uses an MUI drawer below `800px`.
- Safe-area and dynamic viewport CSS support modern Android and iOS browsers.
