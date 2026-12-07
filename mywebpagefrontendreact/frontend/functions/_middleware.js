// Cloudflare Pages middleware: records one data point per page load for the private /stats page.
//
// What is stored (Workers Analytics Engine dataset bound as VISITS; kept ~3 months by Cloudflare):
//   page path, network/company name of the connection (e.g. "Microsoft Corporation"), city,
//   region, country, link tag (?ref=... or utm_source/utm_campaign), referrer host, device type.
// What is NOT stored: IP addresses, cookies, full user agents or anything that identifies a person.
//
// Skipped: bots and scripts, the stats page and API, prefetches, and your own visits once you have
// signed in to /stats (Cloudflare Access sets a CF_Authorization cookie on the site).
// public/_routes.json (written by scripts/prerender.mjs) limits Functions to page URLs and /api/*,
// so images, scripts and the résumé PDF never run this code.

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|uptime|monitor|curl|wget|python|httpclient|go-http|java\/|node-fetch|axios|okhttp|facebookexternalhit|embedly|whatsapp|telegram|discord|slack/i;

const clip = (v, n = 96) => String(v || '').slice(0, n);

function tagOf(url) {
  const p = url.searchParams;
  return clip(p.get('ref') || p.get('utm_campaign') || p.get('utm_source') || '', 64);
}

function refererHost(request, url) {
  try {
    const host = new URL(request.headers.get('referer') || '').hostname;
    return host && host !== url.hostname ? host : '';
  } catch {
    return '';
  }
}

function shouldRecord(request, url) {
  if (request.method !== 'GET') return false;
  if (url.pathname.startsWith('/api/') || url.pathname === '/stats' || url.pathname.startsWith('/stats/')) return false;
  if (!(request.headers.get('accept') || '').includes('text/html')) return false;
  const purpose = request.headers.get('sec-purpose') || request.headers.get('purpose') || '';
  if (/prefetch|prerender/i.test(purpose)) return false;
  const ua = request.headers.get('user-agent') || '';
  if (!ua || BOT.test(ua)) return false;
  if (/(?:^|;\s*)CF_Authorization=/.test(request.headers.get('cookie') || '')) return false; // you, signed in
  return true;
}

export async function onRequest(context) {
  const { request, env } = context;
  try {
    const url = new URL(request.url);
    if (env.VISITS && shouldRecord(request, url)) {
      const cf = request.cf || {};
      const ua = request.headers.get('user-agent') || '';
      const device = /ipad|tablet/i.test(ua) ? 'Tablet' : /mobi|android|iphone/i.test(ua) ? 'Mobile' : 'Desktop';
      const path = url.pathname.replace(/\.html$/, '').replace(/\/+$/, '') || '/';
      env.VISITS.writeDataPoint({
        indexes: [clip(path, 64)],
        blobs: [
          clip(path, 200), // blob1 page
          clip(cf.asOrganization), // blob2 network / company
          clip(cf.city), // blob3 city
          clip(cf.region), // blob4 region / state
          clip(cf.country, 8), // blob5 country code
          tagOf(url), // blob6 link tag
          refererHost(request, url), // blob7 referrer host
          device // blob8 device type
        ],
        doubles: [1]
      });
    }
  } catch {
    // Never let stats logging break the site.
  }
  return context.next();
}
