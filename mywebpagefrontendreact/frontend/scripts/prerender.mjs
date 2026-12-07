// Build step 3 of `npm run build` (after the browser build and the SSR build):
// writes a real, readable HTML file for every page so search engines, AI crawlers and
// link previews see the content without running JavaScript.
//
//   dist/about.html, dist/experience.html, ...  one per page in content/navigation.js
//   dist/index.html                             the home page (same content as /about)
//   dist/sitemap.xml                            list of pages for search engines
//   dist/llms.txt                               plain-text summary for AI assistants (llmstxt.org)
//   dist/_routes.json                           which URLs run Cloudflare Pages Functions
//
// Cloudflare Pages serves dist/experience.html at /experience. In the browser the
// React app then takes over exactly as before.
import { readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

const { render, headTags, hiddenPages, homePage, llmsText, pages, siteUrl } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);

const template = await readFile(path.join(dist, 'index.html'), 'utf-8');
if (!template.includes('<div id="root"></div>')) {
  throw new Error('dist/index.html has no empty <div id="root"></div>; was it already prerendered?');
}

function pageHtml(pagePath) {
  const { html, styles } = render(`/${pagePath}`);
  return template
    .replace(/\s*<title>[^<]*<\/title>/, '')
    .replace(/\s*<meta name="description"[^>]*>/, '')
    .replace(/\s*<noscript>[\s\S]*?<\/noscript>/, '')
    .replace('</head>', `    ${headTags(pagePath)}\n    ${styles}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${html}</div>`);
}

const written = [];
for (const { path: pagePath } of pages) {
  const html = pageHtml(pagePath);
  if (!html.includes('<h1>')) throw new Error(`Prerendered /${pagePath} has no <h1>; rendering failed`);
  await writeFile(path.join(dist, `${pagePath}.html`), html);
  written.push(pagePath);
  if (pagePath === homePage) await writeFile(path.join(dist, 'index.html'), html);
}

// Private pages (e.g. /stats): prerendered with "noindex", never added to the sitemap.
for (const { path: pagePath } of hiddenPages) {
  await writeFile(path.join(dist, `${pagePath}.html`), pageHtml(pagePath));
}

// Sitemap: every page, with today's date as "last modified".
const today = new Date().toISOString().slice(0, 10);
const urls = written
  .map((p) => `  <url>\n    <loc>${siteUrl}/${p}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`)
  .join('\n');
await writeFile(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
);

await writeFile(path.join(dist, 'llms.txt'), llmsText());

// Cloudflare Pages Functions run only for these URLs: the pages (visit counting in
// functions/_middleware.js) and /api/*. Images, scripts and PDFs are served without them,
// which keeps well inside the free Functions allowance.
const routes = { version: 1, include: ['/', ...written.map((p) => `/${p}`), '/api/*'], exclude: [] };
await writeFile(path.join(dist, '_routes.json'), `${JSON.stringify(routes, null, 2)}\n`);

await rm(ssrDir, { recursive: true, force: true });
console.log(`prerendered ${written.length} pages (${written.join(', ')}) + index.html + sitemap.xml + llms.txt + _routes.json`);
