# Private stats page (pshivak.com/stats)

`https://pshivak.com/stats` shows visitor statistics from **Cloudflare Web Analytics** for the
last 24 hours, 7 days or 30 days:

- **Visits and page views over time** (switch between the two on the chart; hover for exact
  numbers; "Show as table" for the data)
- **Where visitors are from:** a world map shaded by visits (hover a country for its numbers;
  "Show as table" lists every country) plus a top-10 countries list
- **How they found you:** referrers (LinkedIn, Google, GitHub, direct...)
- **Which pages they view**
- **Devices, browsers and operating systems**
- **Page-load performance:** median page load, and Core Web Vitals at the 75th percentile
  (Largest Contentful Paint, Interaction to Next Paint, Cumulative Layout Shift) rated
  Good / Needs improvement / Poor with Google's thresholds

Only you can open it: it is protected by **Cloudflare Access** (sign-in with a one-time code
sent to your email), and the data endpoint checks that sign-in itself as well. It is not in
the menu or sitemap, `robots.txt` disallows it, and the page is marked `noindex`.

## How it works

```mermaid
sequenceDiagram
    autonumber
    participant You as You (browser)
    participant Access as Cloudflare Access
    participant Page as /stats page
    participant Fn as /api/stats (Pages Function)
    participant GQL as Cloudflare Analytics API

    You->>Access: Open pshivak.com/stats
    Access->>You: Sign-in (email one-time code), once per session
    Access->>Page: Allowed: serve the page
    Page->>Fn: fetch /api/stats?days=7 (with Access token)
    Fn->>Fn: Verify Access token (signature, audience, issuer, expiry)
    Fn->>GQL: Query Web Analytics (API token, server-side only)
    GQL-->>Fn: Visits, page views, breakdowns
    Fn-->>Page: JSON (no-store)
    Page-->>You: Charts and lists
```

| Piece | File |
|---|---|
| Page | `src/design/pages/Stats.jsx` (styles under "Private stats page" in `App.css`) |
| World map | `src/design/components/WorldMap.jsx` (lazy-loaded; `d3-geo`, `topojson-client`, `world-atlas` 110m outlines; colors `--map-0`…`--map-4` in `App.css`) |
| Data endpoint | `functions/api/stats.js` (Cloudflare Pages Function; deployed automatically with the site) |
| Hidden-page registration | `hiddenPages` in `src/content/navigation.js` |

The API token never reaches the browser or GitHub; it is stored as an encrypted Cloudflare
setting and used only inside the function.

## One-time setup

**Status: done (2026-12-07).** Access app `pshivak stats` (policy `Only me`), team domain
`twilight-sun-3d23.cloudflareaccess.com`, API token `pshivak stats (read-only)` with
Account Analytics: Read, and the four Pages settings are in place. The steps are kept below
for reference (e.g. if the token is rotated).

Until these steps are done the page shows "Stats aren't set up yet" and the endpoint returns
nothing (it refuses to answer without its settings and a valid sign-in).

### 1. Web Analytics (done)

Workers & Pages → mywebapp → Metrics → Web Analytics → Enable.

### 2. Create an API token (read-only analytics)

1. Cloudflare dashboard → profile icon (top right) → **My Profile** → **API Tokens** → **Create Token**.
2. **Create Custom Token** → *Get started*.
3. Name: `pshivak stats (read-only)`.
4. Permissions: **Account** → **Account Analytics** → **Read**.
5. Account Resources: **Include** → your account.
6. **Continue to summary** → **Create Token**. Copy the token (shown once).

### 3. Protect the page with Cloudflare Access

1. Cloudflare dashboard → **Zero Trust**. The first time, pick a **team name** (this becomes
   `<team>.cloudflareaccess.com`) and the **Free** plan (up to 50 users; Cloudflare may ask for
   a payment method even though it is free).
2. **Access** → **Applications** → **Add an application** → **Self-hosted**.
3. Application name: `pshivak stats`. Session duration: e.g. 24 hours.
4. Add these public hostnames (domain + path), one per row:
   - `pshivak.com` / `stats`
   - `pshivak.com` / `api/stats`
   - `www.pshivak.com` / `stats`
   - `www.pshivak.com` / `api/stats`
5. Add a policy: name `Only me`, action **Allow**, include **Emails** → your email address.
6. Login method: **One-time PIN** (default) is fine.
7. Save. Open the application again and copy its **Application Audience (AUD) Tag**
   (Overview / Basic information).
8. Note your **team domain**: Zero Trust → **Settings** → team name and domain
   (e.g. `shiva.cloudflareaccess.com`).

### 4. Add the settings to the Pages project

Workers & Pages → **mywebapp** → **Settings** → **Variables and Secrets** → **Add**
(environment: **Production**):

| Name | Type | Value |
|---|---|---|
| `CF_API_TOKEN` | **Secret** (encrypt) | the token from step 2 |
| `CF_ACCOUNT_ID` | Text | your account ID (the long hex string in the dashboard URL, or Account Home → account menu → Copy account ID) |
| `ACCESS_TEAM_DOMAIN` | Text | e.g. `shiva.cloudflareaccess.com` |
| `ACCESS_AUD` | Text | the AUD tag from step 3 |
| `CF_SITE_TAG` | Text, optional | Web Analytics site tag, only if the account has more than one analytics site |

### 5. Redeploy

Settings only apply to new deployments: Deployments → latest → **Retry deployment**, or push any change.

Then open `https://pshivak.com/stats`, sign in with the code emailed to you, and the stats appear.

## Troubleshooting

| Message on the page | Meaning / fix |
|---|---|
| Stats aren't set up yet (lists names) | Those settings are missing in step 4, or the site wasn't redeployed after adding them |
| Sign in required | Opened without Access (e.g. `mywebapp-77a.pages.dev/stats`) or the Access app is missing a hostname/path from step 3, or `ACCESS_AUD` / `ACCESS_TEAM_DOMAIN` don't match |
| Couldn't load stats from Cloudflare (with details) | The API token lacks **Account Analytics: Read**, belongs to another account, or `CF_ACCOUNT_ID` is wrong |
| All zeros | Web Analytics was only just enabled, or no visits yet in the chosen range; data appears after the next deploy and real visits |
| A performance tile says "Not available" with "Cloudflare said: ..." | Cloudflare rejected that metric's field name (each metric is fetched separately so the rest still works). The message names the field; update it in `performanceQueries` in `functions/api/stats.js` |

Notes:

- Performance data comes from real visitors' browsers (Cloudflare reports times in microseconds;
  the page shows ms / s). Few visits means few samples, so early numbers can be noisy.
- The map uses fixed bins (1–2, 3–9, 10–29, 30–99, 100+ visits). Very small countries
  (e.g. Singapore, Hong Kong) aren't drawn at this map's detail; they're named under the map.
- Lists are sorted by visits. Countries show full names; your own site (clicks between your
  pages) is left out of Referrers.
- Headless Chrome (automated site checks, e.g. screenshot tests) is excluded from all counts.
- "Visits" are Cloudflare Web Analytics visits (a page view arriving from another site or
  typed directly); bots are excluded and no cookies are used. Times are UTC.
- The free Web Analytics plan keeps about 6 months of data; the page shows up to 30 days.
- Pages Functions are free up to 100,000 requests per day; this page uses one request per view.
- Local development (`npm start`) has no Functions, so the page says stats only work on the live site.
