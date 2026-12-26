import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildDataset, buildIndex, cleanWebsite, parseCsv, slugify } from '../../scripts/lib.mjs';
import { dict } from '../../src/i18n';
import { cardRules } from '../../src/data/cards';
import { libraries, dataset } from '../../src/lib/data';

const row = (over: Record<string, string>) => ({
  name: 'Main Library', system: '', type: 'branch', province: 'AB', city: 'Olds', address: '1 Road', postal_code: 'T4H 1A1',
  phone: '', website: '', source: 'Alberta Public Library Directory', source_year: '2026', website_checked_status: 'no_website', ...over,
});

describe('import', () => {
  it('parses quoted CSV', () => {
    expect(parseCsv('a,b\r\n"1, rue ""A""",2\n')).toEqual([{ a: '1, rue "A"', b: '2' }]);
  });
  it('slugs names', () => expect(slugify("Bibliothèque de l'Île")).toBe('bibliotheque-de-l-ile'));
  it('links only checked, safe websites', () => {
    expect(cleanWebsite('https://a.ca', 'ok')).toBe('https://a.ca/');
    expect(cleanWebsite('https://a.ca', 'dns_error')).toBeUndefined();
    expect(cleanWebsite('javascript:alert(1)', 'ok')).toBeUndefined();
    expect(cleanWebsite('https://www.saintjohnlibrary.ca/x', 'ok')).toBeUndefined();
    expect(cleanWebsite('http://www.rainyriverlibrary.com', 'ok_redirect_other_domain')).toBeUndefined();
    expect(cleanWebsite('http://www.torontopubliclibrary.ca', 'ok_redirect_other_domain')).toBe('https://tpl.ca/');
  });
  it('omits blank fields, unlicensed sources and name-only rows', () => {
    const { libraries } = buildDataset([row({}), row({ name: 'X', source: 'GNB: Libraries by community', province: 'NB' }), row({ name: 'Empty', city: '', address: '' })], '2026-12-25');
    expect(libraries).toHaveLength(1);
    expect(libraries[0]).not.toHaveProperty('phone');
    expect(libraries[0]).not.toHaveProperty('website');
  });
  it('keeps an organisation apart from the locations in its town', () => {
    const data = buildDataset([row({}), row({ name: 'Olds Library Board', type: 'system', website: 'https://olds.ca', website_checked_status: 'ok' })], '2026-12-25');
    expect(data.libraries).toHaveLength(1);
    expect(data.libraries[0]).not.toHaveProperty('website');
    expect(data.organisations.map((o) => o.website)).toEqual(['https://olds.ca/']);
  });
  it('drops phone numbers that cannot be trusted', () => {
    const phones = (...rows: Record<string, string>[]) => buildDataset(rows, 'd').libraries.map((l) => l.phone);
    expect(phones(row({ phone: '403-555-0100' }))).toEqual(['403-555-0100']);
    expect(phones(row({ phone: '604-555-0100' }))).toEqual([undefined]);
    expect(phones(row({ phone: '403-555-0100' }), row({ city: 'Banff', phone: '(403) 555-0100' }))).toEqual([undefined, undefined]);
    expect(phones(row({ province: 'BC', phone: '250-555-0100', source: 'BC Data Catalogue service points' }))).toEqual([undefined]);
  });
  it('replaces a city that repeats the data provider', () => {
    const fix = { province: 'ON', name: 'Aboyne', address: '1 Road', city: 'Waterloo', census_subdivision: 'Centre Wellington' };
    const data = buildDataset([row({ province: 'ON', name: 'Aboyne', city: 'Waterloo', source: 'Statistics Canada ODCAF v1.0' })], 'd', [fix]);
    expect(data.libraries[0]!.city).toBe('Centre Wellington');
  });
  it('gives duplicate names different slugs', () => {
    const slugs = buildDataset([row({}), row({ address: '2 Road' })], '2026-12-25').libraries.map((l) => l.slug);
    expect(new Set(slugs).size).toBe(2);
  });
  it('adds coordinates from the postal code area', () => {
    expect(buildIndex(buildDataset([row({})], 'd').libraries, { T4H: [51.8, -114.1] })[0]!.slice(6)).toEqual([51.8, -114.1]);
  });
});

describe('details checked on official pages', () => {
  const official = parseCsv(readFileSync('data/sources/bc-official.csv', 'utf8'));

  it('gives a page, a date and a valid number for every record', () => {
    for (const o of official) {
      expect(o.page_url, o.name).toMatch(/^https?:\/\//);
      expect(o.page_url).not.toMatch(/\/\/(www\.)?vpl\.ca|saintjohnlibrary/);
      expect(o.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (o.phone) expect(o.phone, o.name).toMatch(/^(236|250|604|672|778)-\d{3}-\d{4}$/);
      // Okanagan Regional Library's head office line appears on every page of its site.
      if (o.phone === '250-546-8311') expect(o.address).toContain('Smith');
    }
  });
  it('applies every record to exactly one library', () => {
    expect(libraries.filter((l) => l.checked)).toHaveLength(official.length);
  });
});

describe('shipped content', () => {
  it('has a source for every record and no unlicensed provinces', () => {
    const ids = new Set(dataset.sources.map((s) => s.id));
    expect(libraries.every((l) => ids.has(l.source))).toBe(true);
    expect(libraries.filter((l) => ['NB', 'NT', 'NU'].includes(l.province))).toEqual([]);
    expect(new Set(libraries.map((l) => `${l.province}/${l.slug}`)).size).toBe(libraries.length);
  });
  it('shows no phone number that is shared between towns or from another province', () => {
    const codes: Record<string, RegExp> = {
      BC: /^(236|250|604|672|778)/,
      AB: /^(368|403|587|780|825)/, NL: /^(709|879)/, SK: /^(306|474|639)/, MB: /^(204|431|584)/, NS: /^(782|902)/,
      ON: /^(226|249|289|343|365|382|416|437|519|548|613|647|683|705|742|753|807|905|942)/,
      QC: /^(263|354|367|418|438|450|468|514|579|581|819|873)/,
    };
    const towns = new Map<string, Set<string>>();
    for (const l of libraries.filter((l) => l.phone)) {
      // A number read on the official page may be a system's central line, shared between towns.
      const n = l.phone!.replace(/(ext\.?|x)\s*\d+$/i, '').replace(/\D/g, '').slice(-10);
      if (l.province === 'BC') expect(l.checked?.phone, `unchecked BC phone for ${l.name}`).toBe(true);
      if (!/^8(00|33|44|55|66|77|88)/.test(n)) expect(n, `${l.name}: ${l.phone}`).toMatch(codes[l.province]!);
      if (!l.checked) towns.set(n, (towns.get(n) ?? new Set()).add(`${l.province}|${l.city}`));
    }
    expect([...towns].filter(([, t]) => t.size > 1)).toEqual([]);
  });
  it('places Waterloo-region provider entries in their own municipality', () => {
    expect(libraries.find((l) => l.name === 'Aboyne Branch Library')?.city).toBe('Centre Wellington');
    expect(libraries.filter((l) => l.city === 'Waterloo' && l.website && !/waterloo|wpl/.test(l.website))).toEqual([]);
    expect(libraries.filter((l) => l.province === 'ON' && ['Middlesex', 'Huron County'].includes(l.city ?? '') && l.type === 'branch' && l.address?.includes('Main'))).toEqual([]);
  });
  it('has no long dashes and never links the spam domain', () => {
    const text = JSON.stringify([dict, cardRules, dataset]) + readFileSync('public/data/fsa.json', 'utf8');
    expect(text).not.toMatch(/[\u2012-\u2015]/);
    expect(text).not.toContain('saintjohnlibrary');
  });
  it('has no lost or garbled characters in any library text', () => {
    // "?", inverted "?", U+FFFD, control characters and UTF-8 read as Latin-1
    const broken = /[?\u00BF\uFFFD\u0000-\u001F\u0080-\u009F]|\u00C3[\u0080-\u00BF]|\u00C2[\u0080-\u00BF]|\u00E2\u20AC/;
    const bad = libraries.flatMap((l) => [l.name, l.system, l.city, l.address]).filter((v) => v && broken.test(v));
    expect(bad).toEqual([]);
  });
  it('keeps the repaired names', () => {
    expect(libraries.some((l) => l.name === 'n\u0259\u0301c\u0313a\u0294mat ct Strathcona Branch')).toBe(true);
    const fixed = buildDataset([row({ address: '764 rue Br\u00BF beuf' })], '2026-12-25').libraries[0]!;
    expect(fixed.address).toBe('764 rue Br\u00E9beuf');
  });
  it('has matching English and French keys', () => {
    const shape = (v: unknown): unknown => Array.isArray(v) ? v.map(shape) : v && typeof v === 'object'
      ? Object.fromEntries(Object.entries(v).sort().map(([k, x]) => [k, shape(x)])) : typeof v;
    expect(shape(dict.fr)).toEqual(shape(dict.en));
  });
});
