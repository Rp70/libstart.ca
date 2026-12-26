// Builds public/data/fsa.json (postal code area -> coordinates) from GeoNames, CC BY 4.0.
// Download https://download.geonames.org/export/zip/CA.zip, unzip, then:
//   npm run import:postal -- path/to/CA.txt
import { readFileSync, writeFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) throw new Error('Pass the path to GeoNames CA.txt');
const table = {};
for (const line of readFileSync(file, 'utf8').split('\n')) {
  const cols = line.split('\t');
  const lat = Number(cols[9]), lng = Number(cols[10]);
  if (/^[A-Z]\d[A-Z]$/.test(cols[1] ?? '') && lat && lng) table[cols[1]] = [Math.round(lat * 1e3) / 1e3, Math.round(lng * 1e3) / 1e3];
}
writeFileSync(new URL('../public/data/fsa.json', import.meta.url), JSON.stringify(table));
console.log(`${Object.keys(table).length} postal code areas`);
