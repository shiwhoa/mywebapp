import React, { useMemo, useState } from 'react';
import { geoEqualEarth, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import world from 'world-atlas/countries-110m.json';

// Choropleth of visits by country for the private /stats page. Loaded lazily, so the map
// data (~100 KB) is only downloaded on that page. Countries are matched by ISO code:
// Cloudflare reports two-letter codes, world-atlas uses ISO 3166-1 numeric ids.

// ISO 3166-1 alpha-2 -> numeric id (as used by world-atlas), generated for the 110m map.
const NUMERIC = { AE:'784', AF:'004', AL:'008', AM:'051', AO:'024', AQ:'010', AR:'032', AT:'040', AU:'036', AZ:'031', BA:'070', BD:'050', BE:'056', BF:'854', BG:'100', BI:'108', BJ:'204', BN:'096', BO:'068', BR:'076', BS:'044', BT:'064', BW:'072', BY:'112', BZ:'084', CA:'124', CD:'180', CF:'140', CG:'178', CH:'756', CI:'384', CL:'152', CM:'120', CN:'156', CO:'170', CR:'188', CU:'192', CY:'196', CZ:'203', DE:'276', DJ:'262', DK:'208', DO:'214', DZ:'012', EC:'218', EE:'233', EG:'818', EH:'732', ER:'232', ES:'724', ET:'231', FI:'246', FJ:'242', FK:'238', FR:'250', GA:'266', GB:'826', GE:'268', GH:'288', GL:'304', GM:'270', GN:'324', GQ:'226', GR:'300', GT:'320', GW:'624', GY:'328', HN:'340', HR:'191', HT:'332', HU:'348', ID:'360', IE:'372', IL:'376', IN:'356', IQ:'368', IR:'364', IS:'352', IT:'380', JM:'388', JO:'400', JP:'392', KE:'404', KG:'417', KH:'116', KP:'408', KR:'410', KW:'414', KZ:'398', LA:'418', LB:'422', LK:'144', LR:'430', LS:'426', LT:'440', LU:'442', LV:'428', LY:'434', MA:'504', MD:'498', ME:'499', MG:'450', MK:'807', ML:'466', MM:'104', MN:'496', MR:'478', MW:'454', MX:'484', MY:'458', MZ:'508', NA:'516', NC:'540', NE:'562', NG:'566', NI:'558', NL:'528', NO:'578', NP:'524', NZ:'554', OM:'512', PA:'591', PE:'604', PG:'598', PH:'608', PK:'586', PL:'616', PR:'630', PS:'275', PT:'620', PY:'600', QA:'634', RO:'642', RS:'688', RU:'643', RW:'646', SA:'682', SB:'090', SD:'729', SE:'752', SI:'705', SK:'703', SL:'694', SN:'686', SO:'706', SR:'740', SS:'728', SV:'222', SY:'760', SZ:'748', TD:'148', TF:'260', TG:'768', TH:'764', TJ:'762', TL:'626', TM:'795', TN:'788', TR:'792', TT:'780', TW:'158', TZ:'834', UA:'804', UG:'800', US:'840', UY:'858', UZ:'860', VE:'862', VN:'704', VU:'548', XK:'XK', YE:'887', ZA:'710', ZM:'894', ZW:'716' };
const BY_NAME = { Kosovo: 'XK' }; // map shapes without a numeric id

// Fixed bins suit a small site better than equal-width ones (one big country would
// otherwise flatten everything else). Shades come from the sequential blue ramp.
const BINS = [
  { min: 1, max: 2 },
  { min: 3, max: 9 },
  { min: 10, max: 29 },
  { min: 30, max: 99 },
  { min: 100, max: Infinity }
];
const binOf = (v) => (v > 0 ? BINS.findIndex((b) => v >= b.min && v <= b.max) : -1);
const binLabel = (b) => (b.max === Infinity ? `${b.min}+` : b.min === b.max ? `${b.min}` : `${b.min}–${b.max}`);

const fmt = (n) => Number(n || 0).toLocaleString('en-US');
const WIDTH = 960;
const HEIGHT = 470;

const shapes = (() => {
  const all = feature(world, world.objects.countries).features.filter((f) => f.id !== '010'); // no Antarctica
  const projection = geoEqualEarth().fitExtent([[4, 4], [WIDTH - 4, HEIGHT - 4]], { type: 'FeatureCollection', features: all });
  const path = geoPath(projection);
  return all.map((f) => ({ id: f.id || BY_NAME[f.properties.name] || f.properties.name, name: f.properties.name, d: path(f) }));
})();
const onMap = new Set(shapes.map((s) => s.id));

export default function WorldMap({ countries }) {
  const [active, setActive] = useState(null);
  const byId = useMemo(() => {
    const m = new Map();
    for (const c of countries) {
      const id = NUMERIC[c.code];
      if (id) m.set(id, c);
    }
    return m;
  }, [countries]);
  const offMap = countries.filter((c) => !NUMERIC[c.code] || !onMap.has(NUMERIC[c.code]));
  const activeShape = active && shapes.find((s) => s.id === active.id);
  const activeData = active && byId.get(active.id);

  return (
    <figure className="stats-card stats-map">
      <figcaption className="stats-card-title">Visitors by country</figcaption>
      <div className="stats-map-plot" onMouseLeave={() => setActive(null)}>
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={`World map of visits by country: ${countries.length} countries`}>
          {shapes.map((s) => {
            const c = byId.get(s.id);
            const bin = binOf(c?.visits || 0);
            return (
              <path
                key={s.id}
                d={s.d}
                className={`stats-map-country${bin >= 0 ? ` is-bin-${bin}` : ''}${active?.id === s.id ? ' is-active' : ''}`}
                tabIndex={c ? 0 : undefined}
                aria-label={c ? `${c.name}: ${fmt(c.visits)} visits, ${fmt(c.views)} page views` : undefined}
                onMouseMove={(e) => {
                  const box = e.currentTarget.ownerSVGElement.getBoundingClientRect();
                  setActive({ id: s.id, x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height });
                }}
                onFocus={(e) => {
                  const box = e.currentTarget.getBBox();
                  setActive({ id: s.id, x: (box.x + box.width / 2) / WIDTH, y: (box.y + box.height / 2) / HEIGHT });
                }}
                onBlur={() => setActive(null)}
              />
            );
          })}
        </svg>
        {activeShape && (
          <span
            className={`stats-tooltip stats-map-tooltip${active.x > 0.6 ? ' is-left' : ''}`}
            role="tooltip"
            style={{ left: `${active.x * 100}%`, top: `${active.y * 100}%` }}
          >
            <strong>{activeData?.name || activeShape.name}</strong>
            <span>{fmt(activeData?.visits)} visits</span>
            <span>{fmt(activeData?.views)} page views</span>
          </span>
        )}
      </div>
      <div className="stats-map-legend" aria-label="Visits per country">
        <span className="stats-map-legend-title">Visits</span>
        <span className="stats-map-key"><i className="stats-map-swatch" />0</span>
        {BINS.map((b, i) => (
          <span key={b.min} className="stats-map-key"><i className={`stats-map-swatch is-bin-${i}`} />{binLabel(b)}</span>
        ))}
      </div>
      {offMap.length > 0 && (
        <p className="stats-note">Too small to show on the map: {offMap.map((c) => `${c.name || 'Unknown'} (${fmt(c.visits)})`).join(', ')}.</p>
      )}
      <details className="stats-table-toggle">
        <summary>Show as table</summary>
        <table className="stats-table">
          <thead><tr><th>Country</th><th>Visits</th><th>Page views</th></tr></thead>
          <tbody>
            {countries.map((c) => (
              <tr key={c.code || c.name}><td>{c.name || 'Unknown'}</td><td>{fmt(c.visits)}</td><td>{fmt(c.views)}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
