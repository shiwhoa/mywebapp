// Build-time renderer used by scripts/prerender.mjs (never shipped to browsers).
// Renders one page to HTML, plus the MUI/Emotion CSS that page needs, so the
// prerendered file looks right and is readable before any JavaScript runs.
import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { CacheProvider } from '@emotion/react';
import createCache from '@emotion/cache';
import createEmotionServer from '@emotion/server/create-instance';
import App from './design/App';
import { headTags, hiddenPages, homePage, llmsText, pages } from './design/seo';
import { siteUrl } from './content/seo';

export { headTags, hiddenPages, homePage, llmsText, pages, siteUrl };

export function render(url) {
  // Same key as Emotion's default browser cache ("css"), so the browser reuses these styles.
  const cache = createCache({ key: 'css' });
  const { extractCriticalToChunks, constructStyleTagsFromChunks } = createEmotionServer(cache);
  const html = renderToString(
    <CacheProvider value={cache}>
      <App Router={StaticRouter} routerProps={{ location: url }} />
    </CacheProvider>
  );
  const styles = constructStyleTagsFromChunks(extractCriticalToChunks(html));
  return { html, styles };
}
