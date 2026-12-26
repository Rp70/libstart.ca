// Pure search helpers. Used by the browser and by unit tests. Nothing here sends data anywhere.

/** [name, system, city, province, slug, address, lat, lng] */
export type IndexRow = [string, string, string, string, string, string, number | null, number | null];
export type Fsa = Record<string, [number, number]>;
export interface Result { row: IndexRow; km?: number }

export const normalise = (s: string): string =>
  // Lets people type "necamat" for names written with Indigenous letters.
  s.normalize('NFD').replace(/[\p{M}\u0294]/gu, '').toLowerCase().replaceAll('\u0259', 'e').replaceAll('\u02B7', 'w').replaceAll('\u014B', 'ng').replace(/[^a-z0-9]+/g, ' ').trim();

/** Returns the forward sortation area (first 3 characters) if the text looks like a postal code. */
export function fsaOf(input: string): string | null {
  const s = input.toUpperCase().replace(/[\s-]/g, '');
  const m = /^([ABCEGHJ-NPRSTVXY]\d[A-Z])(\d([A-Z]\d?)?)?$/.exec(s);
  return m ? m[1]! : null;
}

export function distanceKm(a: [number, number], b: [number, number]): number {
  const rad = Math.PI / 180;
  const dLat = (b[0] - a[0]) * rad;
  const dLng = (b[1] - a[1]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

export function nearest(rows: IndexRow[], point: [number, number], province = '', limit = 50): Result[] {
  return rows
    .filter((r) => r[6] !== null && (!province || r[3] === province))
    .map((row) => ({ row, km: distanceKm(point, [row[6]!, row[7]!]) }))
    .sort((a, b) => a.km - b.km || a.row[0].localeCompare(b.row[0]))
    .slice(0, limit);
}

/** Text search on city, library name and system. City matches come first. */
export function searchText(rows: IndexRow[], query: string, province = ''): Result[] {
  const q = normalise(query);
  const scored: { row: IndexRow; score: number }[] = [];
  for (const row of rows) {
    if (province && row[3] !== province) continue;
    if (!q) { scored.push({ row, score: 0 }); continue; }
    const city = normalise(row[2]);
    const rest = ` ${normalise(`${row[0]} ${row[1]} ${row[2]} ${row[3]}`)}`;
    if (city === q) scored.push({ row, score: 0 });
    else if (city.startsWith(q)) scored.push({ row, score: 1 });
    else if (q.split(' ').every((w) => rest.includes(` ${w}`))) scored.push({ row, score: 2 });
  }
  return scored
    .sort((a, b) => a.score - b.score || a.row[0].localeCompare(b.row[0]))
    .map(({ row }) => ({ row }));
}

export type Outcome =
  | { kind: 'text'; results: Result[] }
  | { kind: 'postal'; fsa: string; results: Result[] }
  | { kind: 'unknown-postal'; fsa: string; results: Result[] };

export function search(rows: IndexRow[], fsaTable: Fsa, query: string, province = ''): Outcome {
  const fsa = fsaOf(query);
  if (!fsa) return { kind: 'text', results: searchText(rows, query, province) };
  const point = fsaTable[fsa];
  if (!point) return { kind: 'unknown-postal', fsa, results: [] };
  return { kind: 'postal', fsa, results: nearest(rows, point, province) };
}
