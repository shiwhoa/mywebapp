import React, { useEffect, useMemo, useRef, useState } from 'react';
import { geoAlbersUsa, geoEqualEarth, geoPath } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import world from 'world-atlas/countries-110m.json';
import us from 'us-atlas/states-10m.json';

// Dot map of where visits came from (city / postal area), for the private /stats page.
// Each dot is one place; its area grows with the number of visits. Locations are Cloudflare's
// estimate from the visitor's connection, not GPS. Lazy-loaded with the rest of the map code.

const VIEWS = {
  world: { label: 'World', width: 960, height: 470 },
  us: { label: 'United States', width: 960, height: 560 }
};

const geometry = (() => {
  const countries = feature(world, world.objects.countries).features.filter((f) => f.id !== '010');
  const worldProjection = geoEqualEarth().fitExtent([[4, 4], [VIEWS.world.width - 4, VIEWS.world.height - 4]], {
    type: 'FeatureCollection',
    features: countries
  });
  const states = feature(us, us.objects.states);
  const usProjection = geoAlbersUsa().fitExtent([[8, 8], [VIEWS.us.width - 8, VIEWS.us.height - 8]], states);
  return {
    world: {
      projection: worldProjection,
      land: geoPath(worldProjection)({ type: 'FeatureCollection', features: countries }),
      borders: geoPath(worldProjection)(mesh(world, world.objects.countries, (a, b) => a !== b))
    },
    us: {
      projection: usProjection,
      land: geoPath(usProjection)(states),
      borders: geoPath(usProjection)(mesh(us, us.objects.states, (a, b) => a !== b))
    }
  };
})();

const fmt = (n) => Number(n || 0).toLocaleString('en-US');
const MIN_R = 3.5;
const MAX_R = 16;

export default function VisitorMap({ places }) {
  const usVisits = places.filter((p) => p.country === 'US').reduce((s, p) => s + p.visits, 0);
  const total = places.reduce((s, p) => s + p.visits, 0);
  const [view, setView] = useState(total && usVisits / total >= 0.6 ? 'us' : 'world');
  const [active, setActive] = useState(null);
  const { width, height } = VIEWS[view];
  const geo = geometry[view];
  const max = Math.max(1, ...places.map((p) => p.visits));
  const radius = (v) => MIN_R + (MAX_R - MIN_R) * Math.sqrt(v / max); // on-screen px; area ∝ visits

  // The map scales with the card width; dots keep the same on-screen size (matching the legend).
  const svgRef = useRef(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = svgRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const update = () => setScale(el.getBoundingClientRect().width / width || 1);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [width]);

  const dots = useMemo(
    () =>
      places
        .map((p) => {
          const xy = geo.projection([p.lon, p.lat]);
          return xy ? { ...p, x: xy[0], y: xy[1] } : null;
        })
        .filter(Boolean)
        .sort((a, b) => b.visits - a.visits), // big dots first, small ones drawn on top
    [places, geo]
  );
  const hidden = places.length - dots.length;
  const legend = [...new Set([1, Math.round(max / 2), max])].filter((v) => v >= 1);

  return (
    <figure className="stats-card stats-map stats-dotmap">
      <div className="stats-chart-head">
        <figcaption className="stats-card-title">Visit locations</figcaption>
        <div className="stats-ranges stats-ranges-small" role="group" aria-label="Map area">
          {Object.entries(VIEWS).map(([key, v]) => (
            <button key={key} type="button" aria-pressed={view === key} onClick={() => { setView(key); setActive(null); }}>
              {v.label}
            </button>
          ))}
        </div>
      </div>
      <div className="stats-map-plot" onMouseLeave={() => setActive(null)}>
        <svg ref={svgRef} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Map of ${dots.length} visit locations (${VIEWS[view].label})`}>
          <path className="stats-dotmap-land" d={geo.land} />
          <path className="stats-dotmap-borders" d={geo.borders} />
          {dots.map((d) => (
            <circle
              key={`${d.name}-${d.lat}-${d.lon}`}
              className={`stats-dotmap-dot${active?.name === d.name ? ' is-active' : ''}`}
              cx={d.x}
              cy={d.y}
              r={radius(d.visits) / scale}
              tabIndex={0}
              aria-label={`${d.name}: ${fmt(d.visits)} visits`}
              onMouseEnter={() => setActive(d)}
              onFocus={() => setActive(d)}
              onBlur={() => setActive(null)}
            />
          ))}
        </svg>
        {active && (
          <span
            className={`stats-tooltip stats-map-tooltip${active.x / width > 0.6 ? ' is-left' : ''}`}
            role="tooltip"
            style={{ left: `${(active.x / width) * 100}%`, top: `${(active.y / height) * 100}%` }}
          >
            <strong>{active.name}</strong>
            <span>{fmt(active.visits)} {active.visits === 1 ? 'visit' : 'visits'}</span>
          </span>
        )}
      </div>
      {dots.length > 0 && (
        <div className="stats-map-legend" aria-label="Dot size">
          <span className="stats-map-legend-title">Visits</span>
          {legend.map((v) => (
            <span key={v} className="stats-map-key">
              <svg width={MAX_R * 2 + 2} height={MAX_R * 2 + 2} aria-hidden="true">
                <circle className="stats-dotmap-dot" cx={MAX_R + 1} cy={MAX_R + 1} r={radius(v)} />
              </svg>
              {fmt(v)}
            </span>
          ))}
        </div>
      )}
      <p className="stats-note">
        {dots.length === 0 ? 'No located visits in this view yet. ' : ''}
        {hidden > 0 ? `${hidden} ${hidden === 1 ? 'place is' : 'places are'} outside this view. ` : ''}
        Locations are estimated from each visitor's internet connection: usually right to the city, sometimes to the
        postal area; VPNs and mobile networks can show a different city.
      </p>
      <details className="stats-table-toggle">
        <summary>Show as table</summary>
        <table className="stats-table stats-places-table">
          <thead><tr><th>Place</th><th>Visits</th><th>Coordinates</th></tr></thead>
          <tbody>
            {places.map((p) => (
              <tr key={`${p.name}-${p.lat}-${p.lon}`}>
                <td>{p.name || 'Unknown'}</td>
                <td>{fmt(p.visits)}</td>
                <td>
                  <a href={`https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=11/${p.lat}/${p.lon}`} target="_blank" rel="noreferrer">
                    {p.lat.toFixed(2)}, {p.lon.toFixed(2)}
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
