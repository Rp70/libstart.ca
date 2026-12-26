import { describe, expect, it } from 'vitest';
import { distanceKm, fsaOf, nearest, normalise, search, searchText, splitProvince, suggest, type Fsa, type IndexRow } from '../../src/lib/search';

const rows: IndexRow[] = [
  ['Surrey Branch', 'Surrey Public Library', 'Surrey', 'BC', 'a', '', 49.19, -122.85],
  ['Bibliothèque de Lévis', '', 'Lévis', 'QC', 'b', '', 46.8, -71.18],
  ['Surrey Road Library', '', 'Windsor', 'NS', 'c', '', 45, -64],
  ['No Position', '', 'Nowhere', 'BC', 'd', '', null, null],
];
const fsa: Fsa = { V3T: [49.19, -122.84] };

describe('postal codes', () => {
  it('reads full, spaced, partial and lower-case codes', () => {
    for (const s of ['V3T 5E5', 'v3t5e5', 'V3T', 'V3T-5E5']) expect(fsaOf(s)).toBe('V3T');
  });
  it('does not treat place names as postal codes', () => {
    for (const s of ['Surrey', '12345', 'D1A 1A1', '']) expect(fsaOf(s)).toBeNull();
  });
  it('sorts by distance and skips entries without a position', () => {
    expect(nearest(rows, fsa.V3T!).map((r) => r.row[4])).toEqual(['a', 'b', 'c']);
    expect(distanceKm([49.19, -122.85], [49.19, -122.85])).toBe(0);
    expect(distanceKm([49.28, -123.12], [43.65, -79.38])).toBeGreaterThan(3300);
  });
  it('reports an unknown area', () => {
    expect(search(rows, fsa, 'X9X 9X9').kind).toBe('unknown-postal');
    expect(search(rows, fsa, 'V3T 1A1').kind).toBe('postal');
  });
});

describe('text search', () => {
  it('puts city matches first', () => {
    expect(searchText(rows, 'surrey').map((r) => r.row[4])).toEqual(['a', 'c']);
  });
  it('finds Indigenous names typed with plain letters', () => {
    expect(normalise('n\u0259\u0301c\u0313a\u0294mat ct')).toBe('necamat ct');
  });
  it('reads a province after the city', () => {
    expect(splitProvince('Surrey, BC')).toEqual({ q: 'surrey', province: 'BC' });
    expect(splitProvince('Ontario')).toEqual({ q: 'ontario', province: '' });
    expect(searchText(rows, 'surrey bc').map((r) => r.row[4])).toEqual(['a']);
  });
  it('lists main libraries first', () => {
    const two: IndexRow[] = [['Accessible Services', '', 'X', 'BC', 'z', '', null, null], ['Central Library', '', 'X', 'BC', 'c', '', null, null]];
    expect(searchText(two, 'x').map((r) => r.row[4])).toEqual(['c', 'z']);
  });
  it('suggests close city names', () => {
    expect(suggest(rows, 'Surey')).toEqual(['Surrey']);
    expect(suggest(rows, 'Surrey')).toEqual([]);
  });
  it('ignores accents and filters by province', () => {
    expect(normalise('Lévis')).toBe('levis');
    expect(searchText(rows, 'levis')).toHaveLength(1);
    expect(searchText(rows, 'surrey', 'NS')).toHaveLength(1);
    expect(searchText(rows, '', 'BC')).toHaveLength(2);
  });
});
