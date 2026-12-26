// Pure map helpers: projection, grouping and fitting. No map service and no tiles.
import type { IndexRow } from './search';

export interface Place { x: number; y: number; rows: IndexRow[] }
export interface View { x: number; y: number; scale: number }
export interface Marker { left: number; top: number; places: Place[]; count: number }

const rad = Math.PI / 180;
const t = (lat: number) => Math.tan(Math.PI / 4 + (lat * rad) / 2);
// Lambert conformal conic with the usual parameters for maps of Canada.
const n = Math.log(Math.cos(49 * rad) / Math.cos(77 * rad)) / Math.log(t(77) / t(49));
const F = (Math.cos(49 * rad) * t(49) ** n) / n;
const rho0 = F / t(49) ** n;

/** y grows southwards, as on screen. */
export function project(lat: number, lng: number): [number, number] {
  const rho = F / t(lat) ** n;
  const theta = n * (lng + 95) * rad;
  return [rho * Math.sin(theta), rho * Math.cos(theta) - rho0];
}

/** Libraries sharing a position become one place. Rows without coordinates are left out. */
export function toPlaces(rows: IndexRow[]): Place[] {
  const places = new Map<string, Place>();
  for (const row of rows) {
    if (row[6] === null || row[7] === null) continue;
    const key = `${row[6]},${row[7]}`;
    let place = places.get(key);
    if (!place) {
      const [x, y] = project(row[6], row[7]);
      places.set(key, (place = { x, y, rows: [] }));
    }
    place.rows.push(row);
  }
  return [...places.values()];
}

/** The view that shows all the places, with a margin in pixels. */
export function fit(places: Place[], width: number, height: number, margin = 36): View {
  if (!places.length) return { x: 0, y: 0, scale: 1 };
  let [minX, maxX, minY, maxY] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const p of places) {
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
  }
  const scale = Math.min((width - 2 * margin) / Math.max(maxX - minX, 1e-6), (height - 2 * margin) / Math.max(maxY - minY, 1e-6));
  return { x: (minX + maxX) / 2, y: (minY + maxY) / 2, scale };
}

/** Markers inside the frame, never closer together than `gap` pixels, so each can be pressed. */
export function markers(places: Place[], view: View, width: number, height: number, gap = 48): Marker[] {
  const out: Marker[] = [];
  const edge = 22;
  for (const place of [...places].sort((a, b) => b.rows.length - a.rows.length)) {
    const left = (place.x - view.x) * view.scale + width / 2;
    const top = (place.y - view.y) * view.scale + height / 2;
    if (left < edge || top < edge || left > width - edge || top > height - edge) continue;
    const near = out.find((m) => Math.hypot(m.left - left, m.top - top) < gap);
    if (near) {
      near.places.push(place);
      near.count += place.rows.length;
    } else out.push({ left, top, places: [place], count: place.rows.length });
  }
  // Reading order for the arrow keys.
  return out.sort((a, b) => Math.round(a.top / gap) - Math.round(b.top / gap) || a.left - b.left);
}

export function commonCity(places: Place[]): string {
  const counts = new Map<string, number>();
  for (const p of places) for (const r of p.rows) if (r[2]) counts.set(r[2], (counts.get(r[2]) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? '';
}
