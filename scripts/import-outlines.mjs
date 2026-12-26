// Builds src/data/outlines.json from the Natural Earth 1:10m admin-1 GeoJSON (public domain).
// Usage: npm run import:outlines -- path/to/ne_10m_admin_1_states_provinces.geojson
import { readFileSync, writeFileSync } from 'node:fs';
import { project } from '../src/lib/map.ts';

const SCALE = 10000; // path units per projection unit (one unit is roughly 600 m)
const TOLERANCE = 2.5; // simplification, in path units
const MIN_AREA = 120; // smaller islands are left out, in square path units

/** Douglas-Peucker: keeps the points further than TOLERANCE from the simplified line. */
function simplify(points) {
  if (points.length < 3) return points;
  const [ax, ay] = points[0];
  const [bx, by] = points.at(-1);
  const length = Math.hypot(bx - ax, by - ay);
  let index = 0;
  let max = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const d = length ? Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length : Math.hypot(x - ax, y - ay);
    if (d > max) [index, max] = [i, d];
  }
  if (max <= TOLERANCE) return [points[0], points.at(-1)];
  return [...simplify(points.slice(0, index + 1)).slice(0, -1), ...simplify(points.slice(index))];
}

function area(ring) {
  let sum = 0;
  ring.forEach(([x, y], i) => { const [nx, ny] = ring[(i + 1) % ring.length]; sum += x * ny - nx * y; });
  return Math.abs(sum) / 2;
}

/** One ring as a compact relative path, or '' when it is too small to draw. */
function ringPath(ring) {
  const points = ring.map(([lng, lat]) => project(lat, lng).map((v) => v * SCALE));
  if (area(points) < MIN_AREA) return '';
  const rounded = simplify(points).map((p) => p.map(Math.round));
  const steps = [];
  let [px, py] = rounded[0];
  for (const [x, y] of rounded.slice(1, -1)) {
    if (x !== px || y !== py) steps.push(x - px, y - py);
    [px, py] = [x, y];
  }
  if (steps.length < 4) return '';
  return `M${rounded[0].join(' ')}l${steps.join(' ').replace(/ -/g, '-')}z`;
}

const file = process.argv[2];
if (!file) throw new Error('Give the path of the Natural Earth GeoJSON file.');
const provinces = JSON.parse(readFileSync(file, 'utf8')).features.filter((f) => f.properties.adm0_a3 === 'CAN');
if (provinces.length !== 13) throw new Error(`Expected 13 provinces and territories, found ${provinces.length}.`);
const paths = provinces
  .sort((a, b) => a.properties.iso_3166_2.localeCompare(b.properties.iso_3166_2))
  .map(({ geometry: g }) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).map((polygon) => ringPath(polygon[0])).join(''));
const json = `${JSON.stringify({ scale: SCALE, paths })}\n`;
writeFileSync(new URL('../src/data/outlines.json', import.meta.url), json);
console.log(`${paths.length} outlines, ${Buffer.byteLength(json)} bytes`);
