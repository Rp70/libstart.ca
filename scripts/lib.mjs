/** Minimal RFC 4180 CSV parser. */
export function parseCsv(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      rows.push(row); row = [];
    } else field += c;
  }
  if (field || row.length) rows.push([...row, field]);
  const [header, ...body] = rows;
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h.replace(/^\uFEFF/, ''), (r[i] ?? '').trim()])));
}

export const REDIRECTS = {
  'https://gibsons.bc.libraries.coop/': 'https://gibsonslibrary.ca/',
  'https://pemberton.bc.libraries.coop/': 'https://pembertonlibrary.ca/',
  'https://squamish.bc.libraries.coop/': 'https://squamishlibrary.ca/',
  'http://rdpl.org': 'https://rdpl.org/',
  'http://callinglakelibrary.ab.ca': 'https://www.mdopportunitylibraries.ca/',
  'http://redearthlibrary.ab.ca': 'https://www.mdopportunitylibraries.ca/',
  'http://wabascalibrary.ab.ca': 'https://www.mdopportunitylibraries.ca/',
  'http://wabamunlibrary.ca': 'https://www.pclibraries.ca/',
  'http://sclibrary.ca': 'https://sclibrary.ca/',
  'http://www.bellevillelibrary.com': 'https://www.bellevillelibrary.ca/',
  'http://www.clarington-library.on.ca': 'https://www.cplma.ca/',
  'http://www.brighton.library.on.ca': 'https://www.brightonlibrary.ca/',
  'http://www.ckpl.ca': 'https://www.chatham-kent.ca/library/Pages/default.aspx',
  'http://www.huroncounty.ca/library': 'https://www.huroncountylibrary.ca/',
  'http://www.cobourg.library.on.ca': 'https://www.cobourg.ca/parks-recreation-community/library/',
  'http://www.sdglibrary.ca': 'https://www.sdglibrary.ca/',
  'http://www.wellington.ca/Library': 'https://library.wellington.ca/',
  'http://www.gravenhurstlibrary.ca': 'https://www.gravenhurst.ca/library/',
  'http://www.sudbury.library.on.ca': 'https://www.sudburylibraries.ca/',
  'http://grimsby.ca/library': 'https://www.grimsbylibrary.ca/',
  'http://www.bibliohearst.on.ca': 'http://bibliohearst.ca/en/',
  'http://www.kenorapubliclibrary.org': 'https://www.kenora.ca/living-here/library',
  'http://www.mpl.on.ca': 'https://beinspired.ca/',
  'http://www.oshawalibrary.on.ca': 'https://oshawalibrary.ca/',
  'http://www.parrysoundlibrary.ca': 'https://www.parrysoundlibrary.com/',
  'http://www.phpl.ca': 'https://porthopepubliclibrary.ca/',
  'http://www.powassanlibrary.ca': 'https://www.powassanlibrary.com/',
  'http://www.tbpl.ca': 'https://www.tbpl.ca/',
  'http://www.torontopubliclibrary.ca': 'https://tpl.ca/',
  'http://www.dokisfirstnation.com': 'https://dokis.ca/',
  'http://www.wlfn.com': 'https://atikamekshenganishnawbek.ca/',
};

// Characters lost in a source file, each repaired from an official page. Never add a guessed spelling.
export const CORRECTIONS = [
  // BC Data Catalogue has "?"; its own website link for the branch percent-encodes the full name,
  // which matches the page title at https://www.vpl.ca/location/n%C9%99%CC%81c%CC%93a%CA%94mat-ct-strathcona-branch
  ['neca?mat ct', 'n\u0259\u0301c\u0313a\u0294mat ct'],
  // Ontario 2014 statistics file has U+FFFD; https://casselman.ca/en/recreation-culture/community-and-culture/library
  ['Br\u00BF beuf', 'Br\u00E9beuf'],
  ['Br\uFFFD beuf', 'Br\u00E9beuf'],
];

// Repairs the above; site text uses the plain hyphen only.
const plain = (s) => CORRECTIONS.reduce((t, [from, to]) => t.replaceAll(from, to), s).replace(/[\u2012-\u2015\u2212]/g, '-');

const latin = (s) => s.replaceAll('\u0259', 'e').replaceAll('\u02B7', 'w').replaceAll('\u014B', 'ng').replaceAll('\u0294', '');

export const slugify = (s) =>
  latin(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70).replace(/-+$/, '');

/** Sources without an open licence are left out until permission is given. */
export const SOURCES = [
  ['bc', /^BC Data Catalogue/, 'BC Data Catalogue: public library service points', 'https://catalogue.data.gov.bc.ca/dataset/bc-public-libraries-systems-branches-and-locations', 'Open Government Licence - British Columbia', 'https://www2.gov.bc.ca/gov/content/data/policy-standards/data-policies/open-data/open-government-licence-bc'],
  ['ab', /^Alberta/, 'Alberta Public Library Directory', 'https://open.alberta.ca/dataset/9f4a2390-0b09-4480-b081-a23384732463', 'Open Government Licence - Alberta', 'https://open.alberta.ca/licence'],
  ['qc', /^Bottin/, 'Bottin des bibliothèques publiques du Québec, Bibliothèque et Archives nationales du Québec (changes made)', 'https://www.donneesquebec.ca/recherche/dataset/bibliotheques-du-quebec', 'CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'],
  ['on', /^Ontario public library statistics/, 'Ontario public library statistics', 'https://data.ontario.ca/dataset/ontario-public-library-statistics', 'Open Government Licence - Ontario', 'https://www.ontario.ca/page/open-government-licence-ontario'],
  ['odcaf', /^Statistics Canada/, 'Statistics Canada, Open Database of Cultural and Art Facilities v1.0', 'https://www.statcan.gc.ca/en/lode/databases/odcaf', 'Open Government Licence - Canada', 'https://open.canada.ca/en/open-government-licence-canada'],
  ['nl', /^NL Open Data/, 'Newfoundland and Labrador Open Data: Public Libraries', 'https://opendata.gov.nl.ca/public/opendata/page/?page-id=datasetdetails&id=85', 'Open Government Licence - Newfoundland and Labrador', 'https://opendata.gov.nl.ca/public/opendata/page/?page-id=licence'],
  ['wpg', /^City of Winnipeg/, 'City of Winnipeg Open Data: Library', 'https://data.winnipeg.ca/d/bt47-pkkm', 'Open Government Licence - Canada', 'https://open.canada.ca/en/open-government-licence-canada'],
];

// Keep links that loaded, or that the site would not let a script check. Everything else is dropped,
// including redirects to another domain (a lapsed domain can end up with someone else).
const KEEP_STATUS = /^(|ok|ok_redirect_other_domain|blocked_403|not_checked_host_blocks)$/;

// Inspected by hand on 2026-12-25: squatted, private, broken or empty pages.
const REJECTED = [
  'saintjohnlibrary.ca', 'rainyriverlibrary.com', 'sites.google.com/site/bibliothequeopasatika',
  'townshipofgreatermadawaska.com', 'renfrew.library.on.ca', 'mclboard.com/municipal-', 'temagamifirstnation.ca',
];

/** Redirects to another domain are linked only if inspected: `redirects` maps the old URL to where it went. */
export function cleanWebsite(url, status = '', redirects = REDIRECTS) {
  if (!url || !KEEP_STATUS.test(status)) return undefined;
  const target = status === 'ok_redirect_other_domain' ? redirects[url] : url;
  if (!target) return undefined;
  try {
    const u = new URL(target);
    if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.')) return undefined;
    const address = `${u.hostname.replace(/^www\./, '')}${u.pathname}`;
    if (REJECTED.some((r) => address === r || address.startsWith(`${r}/`) || (r.includes('/') && address.startsWith(r)))) return undefined;
    return u.href;
  } catch {
    return undefined;
  }
}

const key = (r) => `${r.province}|${slugify(r.city ?? '')}`;

/**
 * Organisation rows repeat their own locations. Drop one when a location has the same name, or when it
 * is in a town that already has locations; in the second case keep its contact details with them.
 */
export function splitSystems(records) {
  const branches = records.filter((r) => r.type !== 'system');
  const names = new Set(branches.flatMap((r) => [r.name, r.system].filter(Boolean).map((n) => `${r.province}|${slugify(n)}`)));
  const towns = new Set(branches.filter((r) => r.city).map(key));
  const kept = [...branches];
  const byTown = new Map();
  for (const r of records.filter((r) => r.type === 'system')) {
    if (r.city && towns.has(key(r))) byTown.set(key(r), [...(byTown.get(key(r)) ?? []), r]);
    else if (!names.has(`${r.province}|${slugify(r.name)}`)) kept.push(r);
  }
  return { kept, byTown };
}

/** Turns CSV records into the site dataset. Unknown or blank values are omitted. */
export function buildDataset(records, retrieved) {
  const years = new Map();
  const taken = new Set();
  const libraries = [];
  const eligible = records.filter((r) => r.name && r.province && SOURCES.some(([, re]) => re.test(r.source)));
  const { kept, byTown } = splitSystems(eligible);
  const sorted = kept.sort((a, b) =>
    `${a.province}|${a.name}|${a.city}|${a.address}`.localeCompare(`${b.province}|${b.name}|${b.city}|${b.address}`, 'en'));
  for (const r of sorted) {
    const source = SOURCES.find(([, re]) => re.test(r.source));
    const website = cleanWebsite(r.website, r.website_checked_status);
    // A name alone does not help anyone find a library.
    if (!r.city && !r.address && !r.phone && !website) continue;
    const year = Number(r.source_year);
    years.set(source[0], Math.max(year, years.get(source[0]) ?? 0));
    const base = slugify(plain([r.name, r.city && !r.name.includes(r.city) ? r.city : ''].join(' '))) || 'library';
    let slug = base;
    for (let n = 2; taken.has(`${r.province}/${slug}`); n++) slug = `${base}-${n}`;
    taken.add(`${r.province}/${slug}`);
    const lib = { slug, name: plain(r.name), type: r.type === 'system' ? 'system' : 'branch', province: r.province, source: source[0], year };
    for (const [from, to] of [['system', 'system'], ['city', 'city'], ['address', 'address'], ['postal_code', 'postalCode'], ['phone', 'phone']]) {
      if (r[from]) lib[to] = plain(r[from]);
    }
    if (website) lib.website = website;
    // Several organisations in one town (for example English and French) cannot be matched safely.
    const owners = byTown.get(key(r));
    if (lib.type === 'branch' && !website && owners?.length === 1) {
      const owner = owners[0];
      const url = cleanWebsite(owner.website, owner.website_checked_status);
      if (url) {
        const id = SOURCES.find(([, re]) => re.test(owner.source))[0];
        years.set(id, Math.max(Number(owner.source_year), years.get(id) ?? 0));
        lib.organisation = { name: plain(owner.name), website: url, source: id, year: Number(owner.source_year) };
      }
    }
    libraries.push(lib);
  }
  const sources = SOURCES.filter(([id]) => years.has(id)).map(([id, , name, url, licence, licenceUrl]) =>
    ({ id, name, url, licence, licenceUrl, year: years.get(id), retrieved }));
  return { sources, libraries };
}

/** Compact search index: [name, system, city, province, slug, address, lat, lng] */
export function buildIndex(libraries, fsa) {
  return libraries.map((l) => {
    const point = fsa[(l.postalCode ?? '').slice(0, 3).toUpperCase()];
    return [l.name, l.system ?? '', l.city ?? '', l.province, l.slug, l.address ?? '', point?.[0] ?? null, point?.[1] ?? null];
  });
}
