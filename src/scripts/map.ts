import { commonCity, fit, markers, toPlaces, type Marker, type Place, type View } from '../lib/map';
import type { IndexRow } from '../lib/search';

const PAGE = 25;
const MAX_ZOOM = 512;
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const root = $('map-app');
const frame = $('map');
const layer = $('markers');
const outlines = document.getElementById('outlines')!;
const status = $('map-status');
const panel = $('map-panel');
const heading = $('map-heading');
const list = $<HTMLUListElement>('map-list');
const more = $<HTMLButtonElement>('map-more');
const province = $<HTMLSelectElement>('map-province');
const lang = root.dataset.lang!;
const msg = JSON.parse(root.dataset.messages!) as Record<string, string> & { provinces: Record<string, string>; codes: string[] };

let all: Place[] = [];
let places: Place[] = [];
let view: View = { x: 0, y: 0, scale: 1 };
let base = 1;
let selected: IndexRow[] = [];
let current: Marker[] = [];

const size = () => [frame.clientWidth, frame.clientHeight] as const;
const number = new Intl.NumberFormat(`${lang}-CA`);
// The number drawn on a circle and the one in its accessible name must be written the same way.
const text = (key: string, values: Record<string, string | number>) =>
  msg[key]!.replace(/\{(\w+)\}/g, (_, k: string) => { const v = values[k]!; return typeof v === 'number' ? number.format(v) : v; });
const visible = () => current.flatMap((m) => m.places.flatMap((p) => p.rows));

function button(m: Marker): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'map-marker';
  b.style.left = `${m.left}px`;
  b.style.top = `${m.top}px`;
  b.tabIndex = -1;
  const dot = document.createElement('span');
  dot.setAttribute('aria-hidden', 'true');
  dot.textContent = m.count > 1 ? number.format(m.count) : '';
  if (m.count === 1) dot.className = 'single';
  b.append(dot);
  const first = m.places[0]!.rows[0]!;
  const place = commonCity(m.places) || msg.provinces[first[3]]!;
  b.setAttribute('aria-label', m.count > 1 ? text('cluster', { count: m.count, place }) : text('single', { name: first[0], place }));
  b.title = b.getAttribute('aria-label')!;
  b.addEventListener('click', () => choose(m));
  return b;
}

function draw() {
  const [w, h] = size();
  // The outlines use the same projection, so they only need the same shift and scale as the markers.
  const unit = Number(outlines.dataset.scale);
  outlines.setAttribute('transform', `translate(${w / 2} ${h / 2}) scale(${view.scale / unit}) translate(${-view.x * unit} ${-view.y * unit})`);
  current = markers(places, view, w, h);
  const buttons = current.map(button);
  if (buttons[0]) buttons[0].tabIndex = 0;
  layer.replaceChildren(...buttons);
  status.textContent = text('inView', { count: visible().length });
}

function choose(m: Marker) {
  const max = base * MAX_ZOOM;
  if (m.places.length > 1 && view.scale < max) {
    const [w, h] = size();
    const target = fit(m.places, w, h, 60);
    view = { ...target, scale: Math.min(max, Math.max(view.scale * 2, target.scale)) };
    draw();
    layer.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
  } else open(m.places.flatMap((p) => p.rows));
}

function append() {
  for (const [name, system, city, prov, slug, address] of selected.slice(list.children.length, list.children.length + PAGE)) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.className = 'row-link';
    a.href = `/${lang}/libraries/${prov.toLowerCase()}/${slug}/`;
    const title = document.createElement('strong');
    title.textContent = name;
    const detail = document.createElement('span');
    detail.className = 'block text-base text-muted';
    detail.textContent = [address, city, msg.provinces[prov], system].filter(Boolean).join(' · ');
    a.append(title, detail);
    li.append(a);
    list.append(li);
  }
  more.hidden = list.children.length >= selected.length;
}

function open(rows: IndexRow[]) {
  selected = [...rows].sort((a, b) => a[0].localeCompare(b[0], lang));
  list.replaceChildren();
  heading.textContent = selected.length === 1 ? msg.selectedOne! : text('selected', { count: selected.length });
  panel.hidden = false;
  append();
  heading.focus();
}

function reset() {
  const [w, h] = size();
  view = fit(places, w, h);
  base = view.scale;
  panel.hidden = true;
  draw();
}

function zoom(factor: number) {
  view = { ...view, scale: Math.min(base * MAX_ZOOM, Math.max(base, view.scale * factor)) };
  draw();
}

function move(dx: number, dy: number) {
  const [w, h] = size();
  view = { ...view, x: view.x + (dx * w) / 3 / view.scale, y: view.y + (dy * h) / 3 / view.scale };
  draw();
}

const actions: Record<string, () => void> = {
  in: () => zoom(2), out: () => zoom(0.5), reset,
  north: () => move(0, -1), south: () => move(0, 1), west: () => move(-1, 0), east: () => move(1, 0),
  list: () => open(visible()),
};
root.querySelectorAll<HTMLButtonElement>('[data-action]').forEach((b) => b.addEventListener('click', () => actions[b.dataset.action!]!()));
more.addEventListener('click', () => {
  const next = list.children.length;
  append();
  list.children[next]?.querySelector('a')?.focus();
});
$('map-close').addEventListener('click', () => {
  panel.hidden = true;
  layer.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
});
/** Also run once the data arrives, in case a province was chosen while it was loading. */
function filter() {
  places = province.value ? all.filter((p) => p.rows[0]![3] === province.value) : all;
  reset();
}
province.addEventListener('change', () => { if (all.length) filter(); });
layer.addEventListener('keydown', (e) => {
  const items = [...layer.querySelectorAll('button')];
  const i = items.indexOf(e.target as HTMLButtonElement);
  const steps: Record<string, number> = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 };
  if (i < 0 || !(e.key in steps)) return;
  e.preventDefault();
  const next = items[(steps[e.key]! + items.length) % items.length]!;
  items[i]!.tabIndex = -1;
  next.tabIndex = 0;
  next.focus();
});

async function start() {
  status.textContent = msg.loading!;
  root.hidden = false;
  try {
    const files = await Promise.all(msg.codes.map(async (c) => {
      const res = await fetch(`/data/index/${c}.json`);
      if (!res.ok) throw new Error(c);
      return (await res.json()) as IndexRow[];
    }));
    all = toPlaces(files.flat());
    filter();
    let width = frame.clientWidth;
    new ResizeObserver(() => {
      // Keep the same zoom level. A hidden or collapsed frame has no size to work from.
      if (!frame.clientWidth || frame.clientWidth === width) return;
      width = frame.clientWidth;
      const zoomed = view.scale / base;
      base = fit(places, ...size()).scale;
      view = { ...view, scale: base * zoomed };
      draw();
    }).observe(frame);
  } catch {
    status.textContent = msg.failed!;
  }
}
void start();
