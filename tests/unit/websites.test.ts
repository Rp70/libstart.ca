import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { applyWebsites, cleanWebsite, parseCsv } from '../../scripts/lib.mjs';
import { libraries } from '../../src/lib/data';

const rows = parseCsv(readFileSync(new URL('../../data/sources/websites.csv', import.meta.url), 'utf8'));
const byId = new Map(libraries.map((l) => [`${l.province}/${l.slug}`, l]));
const lib = { slug: 'a', name: 'A', type: 'branch', province: 'BC', source: 'bc', year: 2021 } as const;
const row = (over: Record<string, string> = {}) => ({
  id: 'BC/a', url: 'https://a.ca/x', source_page_url: 'https://a.ca/x', retrieved: '2026-12-25', status: 'verified', ...over,
});

describe('website import', () => {
  it('links a verified website with its source and date', () => {
    expect(applyWebsites([lib], [row()])[0]).toMatchObject({ website: 'https://a.ca/x', websiteCheck: { date: '2026-12-25', url: 'https://a.ca/x' } });
  });
  it('does not link unverified, missing or rejected websites', () => {
    for (const over of [{ status: 'unverified' }, { status: 'not_found', url: '' }, { url: 'https://saintjohnlibrary.ca/' }, { id: 'AB/a' }] as Record<string, string>[]) {
      expect(applyWebsites([lib], [row(over)])[0]).not.toHaveProperty('website');
    }
  });
  it('keeps a website the entry already has', () => {
    expect(applyWebsites([{ ...lib, website: 'https://old.ca/' }], [row()])[0].website).toBe('https://old.ca/');
  });
});

describe('data/sources/websites.csv', () => {
  it('has one row per entry, each for a known library', () => {
    expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
    expect(rows.filter((r) => !byId.has(r.id) || r.id !== `${r.province}/${r.slug}`).map((r) => r.id)).toEqual([]);
  });
  it('gives a status, date and reason, and a safe address with its source when one was found', () => {
    const bad = rows.filter((r) => {
      if (!['verified', 'unverified', 'not_found'].includes(r.status) || !/^\d{4}-\d\d-\d\d$/.test(r.retrieved) || !r.reason) return true;
      if (r.status === 'not_found') return r.url !== '';
      return !cleanWebsite(r.url) || !/^https?:\/\//.test(r.source_page_url) || !['branch-page', 'system-site'].includes(r.kind);
    });
    expect(bad.map((r) => r.id)).toEqual([]);
  });
  it('is applied to the site data: only verified addresses are linked', () => {
    const wrong = rows.filter((r) => {
      const l = byId.get(r.id)!;
      return r.status === 'verified' ? l.website !== cleanWebsite(r.url) : Boolean(l.websiteCheck);
    });
    expect(wrong.map((r) => r.id)).toEqual([]);
  });
});
