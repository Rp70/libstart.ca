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
  it('does not list an organisation again beside its locations, but keeps its website', () => {
    const { libraries } = buildDataset([row({}), row({ name: 'Olds Library Board', type: 'system', website: 'https://olds.ca', website_checked_status: 'ok' })], '2026-12-25');
    expect(libraries).toHaveLength(1);
    expect(libraries[0]!.organisation?.website).toBe('https://olds.ca/');
  });
  it('gives duplicate names different slugs', () => {
    const slugs = buildDataset([row({}), row({ address: '2 Road' })], '2026-12-25').libraries.map((l) => l.slug);
    expect(new Set(slugs).size).toBe(2);
  });
  it('adds coordinates from the postal code area', () => {
    expect(buildIndex(buildDataset([row({})], 'd').libraries, { T4H: [51.8, -114.1] })[0]!.slice(6)).toEqual([51.8, -114.1]);
  });
});

describe('shipped content', () => {
  it('has a source for every record and no unlicensed provinces', () => {
    const ids = new Set(dataset.sources.map((s) => s.id));
    expect(libraries.every((l) => ids.has(l.source))).toBe(true);
    expect(libraries.filter((l) => ['NB', 'NT', 'NU'].includes(l.province))).toEqual([]);
    expect(new Set(libraries.map((l) => `${l.province}/${l.slug}`)).size).toBe(libraries.length);
  });
  it('has no long dashes and never links the spam domain', () => {
    const text = JSON.stringify([dict, cardRules, dataset]) + readFileSync('public/data/fsa.json', 'utf8');
    expect(text).not.toMatch(/[\u2012-\u2015]/);
    expect(text).not.toContain('saintjohnlibrary');
  });
  it('has no lost or garbled characters in any library text', () => {
    // "?", inverted "?", U+FFFD, control characters and UTF-8 read as Latin-1
    const broken = /[?\u00BF\uFFFD\u0000-\u001F\u0080-\u009F]|\u00C3[\u0080-\u00BF]|\u00C2[\u0080-\u00BF]|\u00E2\u20AC/;
    const bad = libraries.flatMap((l) => [l.name, l.system, l.city, l.address, l.organisation?.name]).filter((v) => v && broken.test(v));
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
