// Cloudflare Pages Function: GET /api/stats?days=7
// Returns visitor statistics from Cloudflare Web Analytics for the private /stats page.
//
// Locked down twice:
//   1. Cloudflare Access (Zero Trust) must protect /stats and /api/stats, so only you can sign in.
//   2. This function itself verifies the Access login token (Cf-Access-Jwt-Assertion) against
//      your Access team's public keys and the application's audience tag. Without valid
//      settings or a valid token it returns nothing, so a misconfigured Access app can't leak data.
//
// Settings (Cloudflare → Workers & Pages → mywebapp → Settings → Variables and Secrets, Production):
//   CF_API_TOKEN         secret: API token with "Account → Account Analytics → Read"
//   CF_ACCOUNT_ID        your Cloudflare account ID
//   ACCESS_TEAM_DOMAIN   e.g. "yourteam.cloudflareaccess.com"
//   ACCESS_AUD           the Access application's "Application Audience (AUD) Tag"
//   CF_SITE_TAG          optional: Web Analytics site tag (limits stats to one site)

const GRAPHQL = 'https://api.cloudflare.com/client/v4/graphql';
const REQUIRED = ['CF_API_TOKEN', 'CF_ACCOUNT_ID', 'ACCESS_TEAM_DOMAIN', 'ACCESS_AUD'];

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' }
  });

// ---------- Cloudflare Access token check ----------

const b64urlBytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), (c) => c.charCodeAt(0));
const b64urlJson = (s) => JSON.parse(new TextDecoder().decode(b64urlBytes(s)));

async function accessUser(request, env) {
  const token = request.headers.get('cf-access-jwt-assertion');
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [h, p, sig] = parts;
  let header;
  let payload;
  try {
    header = b64urlJson(h);
    payload = b64urlJson(p);
  } catch {
    return null;
  }
  const team = env.ACCESS_TEAM_DOMAIN.replace(/^https?:\/\//, '').replace(/\/+$/, '');
  const certs = await fetch(`https://${team}/cdn-cgi/access/certs`, { cf: { cacheTtl: 3600 } }).then((r) => r.json());
  const jwk = (certs.keys || []).find((k) => k.kid === header.kid);
  if (!jwk || header.alg !== 'RS256') return null;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlBytes(sig), new TextEncoder().encode(`${h}.${p}`));
  const audiences = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  const now = Math.floor(Date.now() / 1000);
  if (!valid || !audiences.includes(env.ACCESS_AUD) || payload.iss !== `https://${team}` || !(payload.exp > now)) return null;
  return payload.email || 'signed in';
}

// ---------- Web Analytics queries ----------

// The filter is written inline (not as a typed GraphQL variable) so the query doesn't depend
// on Cloudflare's internal input-type names. Values are ISO dates and a hex site tag only.
function filterLiteral(since, until, siteTag, excludeBots = true) {
  const parts = [`{ datetime_geq: "${since}", datetime_leq: "${until}" }`];
  if (siteTag && /^[0-9a-f]{16,64}$/i.test(siteTag)) parts.push(`{ siteTag: "${siteTag}" }`);
  if (excludeBots) parts.push(...EXCLUDE_BROWSERS.map((b) => `{ userAgentBrowser_neq: "${b}" }`));
  return `{ AND: [${parts.join(', ')}] }`;
}

function trafficQuery(filter, byHour) {
  const group = (alias, dimension, limit = 10) =>
    `${alias}: rumPageloadEventsAdaptiveGroups(filter: ${filter}, limit: ${limit}, orderBy: [count_DESC]) { count sum { visits } dimensions { ${dimension} } }`;
  const time = byHour ? 'datetimeHour' : 'date';
  return `query Traffic($account: string!) {
    viewer { accounts(filter: { accountTag: $account }) {
      total: rumPageloadEventsAdaptiveGroups(filter: ${filter}, limit: 1) { count sum { visits } }
      series: rumPageloadEventsAdaptiveGroups(filter: ${filter}, limit: 1000, orderBy: [${time}_ASC]) { count sum { visits } dimensions { ${time} } }
      ${group('countries', 'countryName', 200)}
      ${group('referrers', 'refererHost')}
      ${group('pages', 'requestPath')}
      ${group('browsers', 'userAgentBrowser', 8)}
      ${group('os', 'userAgentOS', 8)}
      ${group('devices', 'deviceType', 5)}
    } }
  }`;
}

// Page-load performance and Core Web Vitals live in separate datasets. Each is fetched in its
// own request so that if Cloudflare renames a field, only that card shows the error.
// Cloudflare reports these times in microseconds; negative values mean "not available".
const performanceQueries = {
  pageLoad: (filter) => `query Perf($account: string!) { viewer { accounts(filter: { accountTag: $account }) {
    rumPerformanceEventsAdaptiveGroups(filter: ${filter}, limit: 1) {
      count
      quantiles { pageLoadTimeP50 pageLoadTimeP75 firstContentfulPaintP75 responseTimeP75 }
    } } } }`,
  lcp: (filter) => `query Lcp($account: string!) { viewer { accounts(filter: { accountTag: $account }) {
    rumWebVitalsEventsAdaptiveGroups(filter: ${filter}, limit: 1) { count quantiles { largestContentfulPaintP75 } } } } }`,
  inp: (filter) => `query Inp($account: string!) { viewer { accounts(filter: { accountTag: $account }) {
    rumWebVitalsEventsAdaptiveGroups(filter: ${filter}, limit: 1) { count quantiles { interactionToNextPaintP75 } } } } }`,
  cls: (filter) => `query Cls($account: string!) { viewer { accounts(filter: { accountTag: $account }) {
    rumWebVitalsEventsAdaptiveGroups(filter: ${filter}, limit: 1) { count quantiles { cumulativeLayoutShiftP75 } } } } }`
};

async function graphql(env, query) {
  const resp = await fetch(GRAPHQL, {
    method: 'POST',
    headers: { authorization: `Bearer ${env.CF_API_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query, variables: { account: env.CF_ACCOUNT_ID } })
  });
  const result = await resp.json().catch(() => ({}));
  if (!resp.ok || result.errors?.length) {
    const error = new Error('analytics_api');
    error.details = (result.errors || []).map((e) => e.message).slice(0, 3);
    error.status = resp.status;
    throw error;
  }
  return result.data?.viewer?.accounts?.[0] || {};
}

// Rows sorted by visits (what the lists show), with readable names.
const rows = (groups, dimension, rename = (n) => n, drop = () => false) =>
  (groups || [])
    .map((g) => ({ name: g.dimensions[dimension] || '', views: g.count, visits: g.sum.visits }))
    .filter((r) => !drop(r.name))
    .map((r) => ({ ...r, name: r.name && rename(r.name), ...(rename === countryName ? { code: r.name } : {}) }))
    .sort((a, b) => b.visits - a.visits || b.views - a.views);

let regionNames;
const countryName = (code) => {
  try {
    regionNames ||= new Intl.DisplayNames(['en'], { type: 'region' });
    return (/^[A-Z]{2}$/.test(code) && regionNames.of(code)) || code;
  } catch {
    return code;
  }
};

const NAMES = {
  ChromeMobile: 'Chrome (mobile)', MobileSafari: 'Safari (mobile)', ChromeMobileiOS: 'Chrome (iPhone)',
  EdgeMobile: 'Edge (mobile)', FirefoxMobile: 'Firefox (mobile)', SamsungInternet: 'Samsung Internet',
  MacOSX: 'macOS', ChromeOS: 'ChromeOS',
  desktop: 'Desktop', mobile: 'Mobile', tablet: 'Tablet',
  'com.google.android.googlequicksearchbox': 'Google app (Android)', 'com.linkedin.android': 'LinkedIn app (Android)'
};
const friendly = (n) => NAMES[n] || n;

// Clicks between your own pages are not "how visitors found you".
const ownSite = (host) => /(^|\.)pshivak\.com$/i.test(host) || /\.pages\.dev$/i.test(host);

// Automated test browsers (e.g. site checks run with headless Chrome) are excluded from every count.
const EXCLUDE_BROWSERS = ['ChromeHeadless', 'HeadlessChrome'];

const micros = (v) => (typeof v === 'number' && v >= 0 ? v : null);

async function performance(env, filter) {
  const run = async (name) => {
    try {
      return [name, await graphql(env, performanceQueries[name](filter))];
    } catch (e) {
      return [name, { error: (e.details && e.details[0]) || 'unavailable' }];
    }
  };
  const results = Object.fromEntries(await Promise.all(Object.keys(performanceQueries).map(run)));
  const first = (r, dataset) => r.error ? null : r[dataset]?.[0];
  const pl = first(results.pageLoad, 'rumPerformanceEventsAdaptiveGroups');
  const vital = (name, field) => {
    const row = first(results[name], 'rumWebVitalsEventsAdaptiveGroups');
    return results[name].error ? { error: results[name].error } : { p75: row?.quantiles?.[field] ?? null, samples: row?.count || 0 };
  };
  return {
    pageLoad: results.pageLoad.error
      ? { error: results.pageLoad.error }
      : {
          samples: pl?.count || 0,
          p50: micros(pl?.quantiles?.pageLoadTimeP50),
          p75: micros(pl?.quantiles?.pageLoadTimeP75),
          fcpP75: micros(pl?.quantiles?.firstContentfulPaintP75),
          responseP75: micros(pl?.quantiles?.responseTimeP75)
        },
    lcp: vital('lcp', 'largestContentfulPaintP75'),
    inp: vital('inp', 'interactionToNextPaintP75'),
    cls: vital('cls', 'cumulativeLayoutShiftP75')
  };
}

export async function onRequestGet({ request, env }) {
  const missing = REQUIRED.filter((name) => !env[name]);
  if (missing.length) return json({ error: 'not_configured', missing }, 503);

  const user = await accessUser(request, env).catch(() => null);
  if (!user) return json({ error: 'unauthorized' }, 401);

  const days = Math.min(Math.max(parseInt(new URL(request.url).searchParams.get('days'), 10) || 7, 1), 30);
  const until = new Date();
  const since = new Date(until.getTime() - days * 24 * 3600 * 1000);
  const byHour = days <= 2;
  const load = (excludeBots) => {
    const filter = filterLiteral(since.toISOString(), until.toISOString(), env.CF_SITE_TAG, excludeBots);
    return Promise.all([graphql(env, trafficQuery(filter, byHour)), performance(env, filter)]);
  };

  let a;
  let perf;
  try {
    // If Cloudflare ever rejects the test-browser exclusion, fall back to unfiltered numbers.
    [a, perf] = await load(true).catch(() => load(false));
  } catch (e) {
    return json({ error: 'analytics_api', details: e.details || [String(e.message)], status: e.status }, 502);
  }
  const total = a.total?.[0];
  return json({
    user,
    days,
    since: since.toISOString(),
    until: until.toISOString(),
    granularity: byHour ? 'hour' : 'day',
    totals: { views: total?.count || 0, visits: total?.sum?.visits || 0 },
    series: (a.series || []).map((g) => ({ t: g.dimensions.datetimeHour || g.dimensions.date, views: g.count, visits: g.sum.visits })),
    countries: rows(a.countries, 'countryName', countryName),
    referrers: rows(a.referrers, 'refererHost', friendly, ownSite),
    pages: rows(a.pages, 'requestPath'),
    browsers: rows(a.browsers, 'userAgentBrowser', friendly, (n) => EXCLUDE_BROWSERS.includes(n)),
    os: rows(a.os, 'userAgentOS', friendly),
    devices: rows(a.devices, 'deviceType', friendly),
    performance: perf
  });
}
