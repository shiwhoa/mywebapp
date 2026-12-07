import React, { Suspense, lazy, useEffect, useState } from 'react';

// The map and its world data load only when this page shows stats.
const WorldMap = lazy(() => import('../components/WorldMap'));
const VisitorMap = lazy(() => import('../components/VisitorMap'));

// Private visitor statistics (pshivak.com/stats), from Cloudflare Web Analytics via
// functions/api/stats.js. Protected by Cloudflare Access; see docs/stats-page.md.

const RANGES = [
  { days: 1, label: 'Last 24 hours' },
  { days: 7, label: 'Last 7 days' },
  { days: 30, label: 'Last 30 days' }
];

const fmt = (n) => Number(n || 0).toLocaleString('en-US');

// Fill hours/days with no traffic so the chart shows gaps as zero, not as missing bars.
function fillSeries(data) {
  const byKey = new Map(data.series.map((p) => [p.t, p]));
  const out = [];
  const hour = data.granularity === 'hour';
  const step = hour ? 3600e3 : 86400e3;
  const start = new Date(data.since);
  const end = new Date(data.until);
  if (hour) start.setUTCMinutes(0, 0, 0);
  else start.setUTCHours(0, 0, 0, 0);
  for (let t = start.getTime(); t <= end.getTime(); t += step) {
    const d = new Date(t);
    const key = hour ? d.toISOString().replace('.000Z', 'Z') : d.toISOString().slice(0, 10);
    const point = byKey.get(key) || [...byKey.values()].find((p) => new Date(p.t).getTime() === t);
    out.push({ t: d, visits: point?.visits || 0, views: point?.views || 0 });
  }
  return out;
}

const timeLabel = (d, hour) =>
  hour
    ? d.toLocaleString('en-US', { weekday: 'short', hour: 'numeric', timeZone: 'UTC' })
    : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

const METRICS = [
  { key: 'visits', label: 'Visits' },
  { key: 'views', label: 'Page views' }
];

function TrafficChart({ data }) {
  const points = fillSeries(data);
  const hour = data.granularity === 'hour';
  const [metric, setMetric] = useState('visits');
  const max = Math.max(1, ...points.map((p) => p[metric]));
  const [active, setActive] = useState(null);
  const tick = Math.max(1, Math.ceil(points.length / 6));
  return (
    <figure className="stats-card stats-chart">
      <div className="stats-chart-head">
        <figcaption className="stats-card-title">{METRICS.find((m) => m.key === metric).label} over time</figcaption>
        <div className="stats-ranges stats-ranges-small" role="group" aria-label="Chart metric">
          {METRICS.map((m) => (
            <button key={m.key} type="button" aria-pressed={metric === m.key} onClick={() => setMetric(m.key)}>{m.label}</button>
          ))}
        </div>
      </div>
      <div className="stats-plot" onMouseLeave={() => setActive(null)}>
        <div className="stats-yaxis" aria-hidden="true">
          <span>{fmt(max)}</span>
          <span>0</span>
        </div>
        <div className="stats-columns" role="list">
          {points.map((p, i) => (
            <div
              key={p.t.toISOString()}
              role="listitem"
              tabIndex={0}
              className={`stats-col${active === i ? ' is-active' : ''}`}
              aria-label={`${timeLabel(p.t, hour)}: ${fmt(p.visits)} visits, ${fmt(p.views)} page views`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            >
              <span className="stats-col-bar" style={{ height: `${(p[metric] / max) * 100}%` }} />
              {active === i && (
                <span className={`stats-tooltip${i > points.length / 2 ? ' is-left' : ''}`} role="tooltip">
                  <strong>{timeLabel(p.t, hour)}</strong>
                  <span>{fmt(p.visits)} visits</span>
                  <span>{fmt(p.views)} page views</span>
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="stats-xaxis" aria-hidden="true">
        {points.map((p, i) => (
          <span key={p.t.toISOString()}>{i % tick === 0 ? timeLabel(p.t, hour) : ''}</span>
        ))}
      </div>
      <details className="stats-table-toggle">
        <summary>Show as table</summary>
        <table className="stats-table">
          <thead><tr><th>{hour ? 'Hour' : 'Date'}</th><th>Visits</th><th>Page views</th></tr></thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.t.toISOString()}><td>{timeLabel(p.t, hour)}</td><td>{fmt(p.visits)}</td><td>{fmt(p.views)}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

// Ranked list: name, bar and figure per row (bars share one scale within the card).
function RankedList({ title, rows, emptyName = 'Unknown', hint }) {
  const max = Math.max(1, ...rows.map((r) => r.visits));
  return (
    <section className="stats-card">
      <h2 className="stats-card-title">{title}</h2>
      {rows.length === 0 ? (
        <p className="stats-empty">{hint || 'No data yet'}</p>
      ) : (
        <ol className="stats-ranked">
          {rows.map((r) => (
            <li key={r.name || emptyName} title={`${r.name || emptyName}: ${fmt(r.visits)} visits${r.views == null ? '' : `, ${fmt(r.views)} page views`}`}>
              <span className="stats-ranked-name">{r.name || emptyName}</span>
              <span className="stats-ranked-track"><span style={{ width: `${(r.visits / max) * 100}%` }} /></span>
              <span className="stats-ranked-value">{fmt(r.visits)}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

// Core Web Vitals thresholds (Google): good / needs improvement / poor, at the 75th percentile.
const RATINGS = {
  good: { label: 'Good', icon: '✓' },
  warning: { label: 'Needs improvement', icon: '!' },
  poor: { label: 'Poor', icon: '✕' }
};
const rate = (value, good, poor) => (value == null ? null : value <= good ? 'good' : value <= poor ? 'warning' : 'poor');
const seconds = (us) => (us == null ? '–' : us >= 1e6 ? `${(us / 1e6).toFixed(2)} s` : `${Math.round(us / 1000)} ms`);

function PerfTile({ name, hint, value, rating, error }) {
  return (
    <div className="stats-card stats-kpi stats-perf">
      <span title={hint}>{name}</span>
      {error ? (
        <p className="stats-perf-error" title={error}>Not available</p>
      ) : (
        <>
          <strong>{value}</strong>
          {rating && (
            <em className={`stats-rating is-${rating}`}>
              <b aria-hidden="true">{RATINGS[rating].icon}</b>{RATINGS[rating].label}
            </em>
          )}
        </>
      )}
    </div>
  );
}

function Performance({ perf }) {
  if (!perf) return null;
  const pl = perf.pageLoad || {};
  const lcp = perf.lcp?.p75 ?? null;
  const inp = perf.inp?.p75 ?? null;
  const cls = perf.cls?.p75 ?? null;
  const errors = [pl.error, perf.lcp?.error, perf.inp?.error, perf.cls?.error].filter(Boolean);
  return (
    <section className="stats-perf-section">
      <h2 className="stats-section-title">Page-load performance</h2>
      <div className="stats-kpis">
        <PerfTile name="Page load (median)" hint="Half of page loads finish faster than this" value={seconds(pl.p50)} error={pl.error} />
        <PerfTile name="Largest paint (LCP)" hint="75th percentile. Good ≤ 2.5 s, poor > 4 s" value={seconds(lcp)} rating={rate(lcp, 2.5e6, 4e6)} error={perf.lcp?.error} />
        <PerfTile name="Responsiveness (INP)" hint="75th percentile. Good ≤ 200 ms, poor > 500 ms" value={seconds(inp)} rating={rate(inp, 2e5, 5e5)} error={perf.inp?.error} />
        <PerfTile name="Layout shift (CLS)" hint="75th percentile. Good ≤ 0.1, poor > 0.25" value={cls == null ? '–' : cls.toFixed(2)} rating={rate(cls, 0.1, 0.25)} error={perf.cls?.error} />
      </div>
      <p className="stats-note">
        {pl.error ? '' : `Page load 75th percentile ${seconds(pl.p75)} · first content ${seconds(pl.fcpP75)} · server response ${seconds(pl.responseP75)}. `}
        Ratings use Google's Core Web Vitals thresholds at the 75th percentile.
      </p>
      {errors.length > 0 && <pre className="stats-details">Cloudflare said: {[...new Set(errors)].join('\n')}</pre>}
    </section>
  );
}

const ago = (iso) => {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (!(mins >= 0)) return '';
  if (mins < 60) return `${mins} min ago`;
  if (mins < 48 * 60) return `${Math.round(mins / 60)} h ago`;
  return `${Math.round(mins / 1440)} days ago`;
};
const when = (iso) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

// Best guess from functions/api/stats.js (network type and crawl pattern); reason on hover.
const VERDICTS = { human: 'Human', bot: 'Bot', unsure: 'Unsure', test: 'Test' };

// Visitor details recorded by functions/_middleware.js (no IP addresses or cookies).
function VisitorDetails({ visitors }) {
  if (!visitors) return null;
  return (
    <section className="stats-visitors">
      <h2 className="stats-section-title">Who's visiting</h2>
      {visitors.error ? (
        <Message title="Visitor details not available yet">
          <p>
            They start appearing after the first visits once the <code>VISITS</code> Analytics Engine binding is
            set up (see <code>docs/stats-page.md</code>).
          </p>
          <pre className="stats-details">{visitors.error}</pre>
        </Message>
      ) : (
        <>
          {visitors.places?.length > 0 && (
            <Suspense fallback={<div className="stats-card stats-map stats-empty">Loading map…</div>}>
              <VisitorMap places={visitors.places} />
            </Suspense>
          )}
          <div className="stats-grid">
            <RankedList title="Networks / companies" rows={visitors.organizations} hint="No visits recorded yet" />
            <RankedList title="Cities" rows={visitors.cities} hint="No visits recorded yet" />
            <RankedList
              title="Tagged links"
              rows={visitors.tags}
              hint="None yet. Share links like pshivak.com/?ref=acme to see which ones bring visitors."
            />
          </div>
          <div className="stats-card stats-recent">
            <h2 className="stats-card-title">Recent visits</h2>
            {visitors.recent.length === 0 ? (
              <p className="stats-empty">No visits recorded yet</p>
            ) : (
              <div className="stats-recent-scroll">
                <table className="stats-table">
                  <thead>
                    <tr><th>When</th><th>Bot or human</th><th>Network / company</th><th>Place</th><th>Landing page</th><th>From</th><th>Device</th></tr>
                  </thead>
                  <tbody>
                    {visitors.recent.map((v, i) => (
                      <tr key={`${v.time}-${i}`}>
                        <td title={when(v.time)}>{ago(v.time)}</td>
                        <td title={v.verdictReason}>
                          {v.verdict && <span className={`stats-verdict is-${v.verdict}`}>{VERDICTS[v.verdict]}</span>}
                        </td>
                        <td>{v.organization || '–'}</td>
                        <td title={v.timezone ? `Time zone: ${v.timezone}` : undefined}>{v.place || '–'}</td>
                        <td>{v.page}</td>
                        <td>{[v.tag && `ref: ${v.tag}`, v.referrer].filter(Boolean).join(' · ') || 'Direct'}</td>
                        <td>{v.device}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <p className="stats-note">
            "Bot or human" is a best guess (hover it for the reason): cloud and hosting networks, and
            several page loads from one place within a minute, are marked Bot.
            One row per visit (the first page someone opens). Network names come from the connection, so office
            networks often show the company and home or mobile connections show the internet provider. Your own
            visits are skipped once you've signed in here. No IP addresses or cookies are stored.
          </p>
        </>
      )}
    </section>
  );
}

function Message({ title, children }) {
  return (
    <div className="stats-card stats-message">
      <h2 className="stats-card-title">{title}</h2>
      {children}
    </div>
  );
}

export default function Stats() {
  const [days, setDays] = useState(7);
  const [state, setState] = useState({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, status: 'loading' }));
    fetch(`/api/stats?days=${days}`, { credentials: 'same-origin', headers: { accept: 'application/json' } })
      .then(async (r) => {
        const type = r.headers.get('content-type') || '';
        const body = type.includes('application/json') ? await r.json() : null;
        if (cancelled) return;
        if (r.ok && body) setState({ status: 'ok', data: body });
        else setState({ status: 'error', code: r.status, body });
      })
      .catch(() => !cancelled && setState({ status: 'error', code: 0, body: null }));
    return () => { cancelled = true; };
  }, [days]);

  const data = state.data;
  const totals = data?.totals || { visits: 0, views: 0 };

  return (
    <section className="stats-section">
      <div className="stats-toolbar">
        <div className="stats-ranges" role="group" aria-label="Time range">
          {RANGES.map((r) => (
            <button key={r.days} type="button" aria-pressed={days === r.days} onClick={() => setDays(r.days)}>
              {r.label}
            </button>
          ))}
        </div>
        {data?.user && <span className="stats-user">Signed in as {data.user}</span>}
      </div>

      {state.status === 'loading' && !data && <p className="stats-empty">Loading stats…</p>}

      {state.status === 'error' && state.code === 503 && state.body?.error === 'not_configured' && (
        <Message title="Stats aren't set up yet">
          <p>Add these settings in Cloudflare (Workers &amp; Pages → mywebapp → Settings → Variables and Secrets), then redeploy:</p>
          <ul>{state.body.missing.map((m) => <li key={m}><code>{m}</code></li>)}</ul>
          <p>Step-by-step instructions are in <code>docs/stats-page.md</code>.</p>
        </Message>
      )}
      {state.status === 'error' && state.code === 401 && (
        <Message title="Sign in required">
          <p>This page is private. <a href="/stats">Sign in with Cloudflare Access</a> to see the stats.</p>
        </Message>
      )}
      {state.status === 'error' && state.code === 502 && (
        <Message title="Couldn't load stats from Cloudflare">
          <p>Check the API token and account ID settings.</p>
          {state.body?.details?.length > 0 && <pre className="stats-details">{state.body.details.join('\n')}</pre>}
        </Message>
      )}
      {state.status === 'error' && ![401, 502, 503].includes(state.code) && (
        <Message title="Stats unavailable">
          <p>Stats only work on the live site (pshivak.com/stats), not in local development.</p>
        </Message>
      )}

      {data && (
        <div className={state.status === 'loading' ? 'stats-body is-loading' : 'stats-body'}>
          <div className="stats-kpis">
            <div className="stats-card stats-kpi"><span>Visits</span><strong>{fmt(totals.visits)}</strong></div>
            <div className="stats-card stats-kpi"><span>Page views</span><strong>{fmt(totals.views)}</strong></div>
            <div className="stats-card stats-kpi">
              <span>Pages per visit</span>
              <strong>{totals.visits ? (totals.views / totals.visits).toFixed(1) : '–'}</strong>
            </div>
            <div className="stats-card stats-kpi"><span>Top country</span><strong>{data.countries[0]?.name || '–'}</strong></div>
          </div>

          <TrafficChart data={data} />

          <Performance perf={data.performance} />

          <h2 className="stats-section-title">Where visitors come from and what they use</h2>
          {data.countries.length > 0 && (
            <Suspense fallback={<div className="stats-card stats-map stats-empty">Loading map…</div>}>
              <WorldMap countries={data.countries} />
            </Suspense>
          )}
          <div className="stats-grid">
            <RankedList title="Countries" rows={data.countries.slice(0, 10)} />
            <RankedList title="Referrers" rows={data.referrers} emptyName="Direct / none" />
            <RankedList title="Pages" rows={data.pages} />
            <RankedList title="Devices" rows={data.devices} />
            <RankedList title="Browsers" rows={data.browsers} />
            <RankedList title="Operating systems" rows={data.os} />
          </div>
          <p className="stats-note">Lists show visits. Source: Cloudflare Web Analytics (privacy-friendly, no cookies; bots excluded). Times in UTC.</p>

          <VisitorDetails visitors={data.visitors} />
        </div>
      )}
    </section>
  );
}
