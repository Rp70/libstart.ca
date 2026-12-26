import { describe, expect, it } from 'vitest';
import { bingoCards } from '../../src/data/bingo';
import { questions } from '../../src/data/quiz';
import { dict } from '../../src/i18n';
import { parseDone, wrapText } from '../../src/lib/bingo';
import { commonCity, fit, markers, project, toPlaces } from '../../src/lib/map';
import { level } from '../../src/lib/quiz';
import type { IndexRow } from '../../src/lib/search';
import outlines from '../../src/data/outlines.json';

const row = (city: string, lat: number | null, lng: number | null, slug = city): IndexRow => [`${city} Library`, '', city, 'BC', slug, '', lat, lng];

describe('map', () => {
  it('has province outlines that line up with the markers', () => {
    // Even-odd ray casting over each outline, read back from its relative path.
    const rings = outlines.paths.flatMap((d) => [...d.matchAll(/M([^l]+)l([^z]+)z/g)].map((m) => {
      let [x, y] = m[1]!.split(' ').map(Number) as [number, number];
      const steps = m[2]!.match(/-?\d+/g)!.map(Number);
      const ring = [[x, y]];
      for (let i = 0; i < steps.length; i += 2) ring.push([(x += steps[i]!), (y += steps[i + 1]!)]);
      return ring as [number, number][];
    }));
    const inside = (lat: number, lng: number) => {
      const [px, py] = project(lat, lng).map((v) => v * outlines.scale) as [number, number];
      return rings.filter((r) => r.filter(([ax, ay], i) => {
        const [bx, by] = r[(i + 1) % r.length]!;
        return ay > py !== by > py && px < ax + ((py - ay) / (by - ay)) * (bx - ax);
      }).length % 2).length === 1;
    };
    expect(outlines.paths).toHaveLength(13);
    for (const [lat, lng] of [[53.92, -122.75], [51.05, -114.07], [50.45, -104.62], [49.9, -97.14], [45.42, -75.7], [45.4, -71.89]] as const) expect(inside(lat, lng), `${lat},${lng}`).toBe(true);
    expect(inside(40.71, -74.0)).toBe(false);
    expect(JSON.stringify(outlines).length).toBeLessThan(100_000);
  });
  it('puts north up and east right', () => {
    const [vx, vy] = project(49.28, -123.12);
    const [hx, hy] = project(44.65, -63.57);
    const [, ny] = project(60, -123.12);
    expect(hx).toBeGreaterThan(vx);
    expect(hy).toBeGreaterThan(ny);
    expect(Number.isFinite(vy)).toBe(true);
  });
  it('joins libraries at one position and leaves out rows without coordinates', () => {
    const places = toPlaces([row('A', 49, -123), row('A', 49, -123, 'a2'), row('B', null, null)]);
    expect(places).toHaveLength(1);
    expect(places[0]!.rows).toHaveLength(2);
  });
  it('fits all places and never puts two markers on top of each other', () => {
    const rows = Array.from({ length: 2000 }, (_, i) => row(`C${i % 9}`, 45 + (i % 41) / 4, -125 + (i % 97) / 1.5, `s${i}`));
    const places = toPlaces(rows);
    const view = fit(places, 360, 400);
    const found = markers(places, view, 360, 400);
    expect(found.reduce((sum, m) => sum + m.count, 0)).toBe(2000);
    for (const a of found) for (const b of found) if (a !== b) expect(Math.hypot(a.left - b.left, a.top - b.top)).toBeGreaterThanOrEqual(48);
  });
  it('names a group after its most common city', () => {
    expect(commonCity(toPlaces([row('B', 49, -123), row('A', 50, -123), row('A', 50, -123, 'x')]))).toBe('A');
  });
});

describe('quiz', () => {
  it('has ten questions with a valid answer in both languages', () => {
    expect(questions).toHaveLength(10);
    for (const q of questions) for (const lang of ['en', 'fr'] as const) {
      expect(q[lang].options).toHaveLength(4);
      expect(q[lang].options[q.answer]).toBeTruthy();
    }
  });
  it('keeps the earlier level thresholds', () => {
    expect([0, 39, 40, 60, 80, 100].map(level)).toEqual([0, 0, 1, 2, 3, 3]);
  });
});

describe('bingo', () => {
  it('has two cards of 25 different squares', () => {
    for (const squares of Object.values(bingoCards)) {
      expect(squares).toHaveLength(25);
      expect(new Set(squares.map((s) => s.id)).size).toBe(25);
    }
  });
  it('ignores blocked, broken or unknown saved values', () => {
    expect(parseDone(null, ['a']).size).toBe(0);
    expect(parseDone('{oops', ['a']).size).toBe(0);
    expect(parseDone('{"a":1}', ['a']).size).toBe(0);
    expect([...parseDone('["a","zz","a"]', ['a', 'b'])]).toEqual(['a']);
  });
  it('wraps long text', () => {
    expect(wrapText('one two three', 7, (s) => s.length)).toEqual(['one two', 'three']);
  });
});

describe('copy', () => {
  it('has no long dashes and no removed programme or tax wording', () => {
    const all = JSON.stringify([dict.en, dict.fr, questions, bingoCards]);
    expect(all).not.toMatch(/[\u2012-\u2015]|champion|\btax|taxes|impôt/i);
  });
});
