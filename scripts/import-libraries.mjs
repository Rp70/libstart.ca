// Converts data/sources/libraries-canada.csv into the site data.
// Usage: npm run import [-- path/to.csv YYYY-MM-DD]
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { buildDataset, buildIndex, parseCsv } from './lib.mjs';

const root = new URL('../', import.meta.url);
const csv = process.argv[2] ?? new URL('data/sources/libraries-canada.csv', root);
const retrieved = process.argv[3] ?? '2026-12-25';
const cities = parseCsv(readFileSync(new URL('data/sources/odcaf-city-corrections.csv', root), 'utf8'));
const official = parseCsv(readFileSync(new URL('data/sources/bc-official.csv', root), 'utf8'));
const websites = parseCsv(readFileSync(new URL('data/sources/websites.csv', root), 'utf8'));
const dataset = buildDataset(parseCsv(readFileSync(csv, 'utf8')), retrieved, cities, official, websites);
const fsa = JSON.parse(readFileSync(new URL('public/data/fsa.json', root), 'utf8'));
writeFileSync(new URL('src/data/libraries.json', root), JSON.stringify(dataset, null, 0).replaceAll('},{', '},\n{') + '\n');
const out = new URL('public/data/index/', root);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const byProvince = Object.groupBy(dataset.libraries, (l) => l.province);
for (const [province, items] of Object.entries(byProvince)) {
  writeFileSync(new URL(`${province}.json`, out), JSON.stringify(buildIndex(items, fsa)));
}
console.log(`${dataset.libraries.length} libraries from ${dataset.sources.length} sources`);
