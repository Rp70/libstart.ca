import { fsaOf, nearest, search, suggest, type Fsa, type IndexRow, type Outcome, type Result } from '../lib/search';

const PAGE = 25;
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const form = $<HTMLFormElement>('finder');
const input = $<HTMLInputElement>('q');
const province = $<HTMLSelectElement>('province');
const results = $('results');
const status = $('status');
const list = $<HTMLUListElement>('list');
const more = $<HTMLButtonElement>('more');
const lang = form.dataset.lang!;
const help = $('help');
const msg = JSON.parse(form.dataset.messages!) as Record<string, string> & { provinces: Record<string, string>; official: Record<string, string> };

let current: Result[] = [];
let shown = 0;
let position: [number, number] | null = null;

const cache = new Map<string, Promise<unknown>>();
function get<T>(url: string): Promise<T> {
  let promise = cache.get(url);
  if (!promise) {
    promise = fetch(url).then((res) => {
      if (!res.ok) throw new Error(url);
      return res.json();
    });
    cache.set(url, promise);
    promise.catch(() => cache.delete(url));
  }
  return promise as Promise<T>;
}

/** One file per province; all of them only when searching all of Canada. */
async function load(): Promise<[IndexRow[], Fsa]> {
  const codes = province.value ? [province.value] : [...province.options].map((o) => o.value).filter(Boolean);
  const [fsa, ...files] = await Promise.all([get<Fsa>('/data/fsa.json'), ...codes.map((c) => get<IndexRow[]>(`/data/index/${c}.json`))]);
  return [(files as IndexRow[][]).flat(), fsa as Fsa];
}

function append() {
  for (const { row, km } of current.slice(shown, shown + PAGE)) {
    const [name, system, city, prov, slug, address] = row;
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.className = 'row-link';
    a.href = `/${lang}/libraries/${prov.toLowerCase()}/${slug}/`;
    const title = document.createElement('strong');
    title.textContent = name;
    const detail = document.createElement('span');
    detail.className = 'block text-base text-muted';
    const distance = km === undefined ? '' : km < 1 ? msg.kmNear! : msg.km!.replace('{km}', String(Math.round(km)));
    detail.textContent = [distance, address, city, msg.provinces[prov], system].filter(Boolean).join(' · ');
    a.append(title, detail);
    li.append(a);
    list.append(li);
  }
  shown = Math.min(shown + PAGE, current.length);
  more.hidden = shown >= current.length;
}

function show(items: Result[], text: string) {
  current = items;
  shown = 0;
  list.replaceChildren();
  help.hidden = true;
  help.replaceChildren();
  status.textContent = text;
  results.hidden = false;
  append();
}

function line(text: string, links: [string, string][]) {
  const p = document.createElement('p');
  p.className = 'mt-3';
  p.append(text);
  for (const [label, href] of links) {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = label;
    a.className = 'ml-3 inline-flex min-h-11 items-center';
    p.append(a);
  }
  return p;
}

/** Nothing found: offer close spellings and say which areas are missing. */
function showHelp(cities: string[]) {
  if (cities.length) help.append(line(msg.didYouMean!, cities.map((c) => [c, `#q=${encodeURIComponent(c)}`])));
  help.append(line(msg.unlisted!, Object.entries(msg.official).map(([code, url]) => [msg.provinces[code]!, url])));
  help.hidden = false;
}

/** Brings the answer into view, below the form on small screens. */
function reveal() {
  status.focus({ preventScroll: true });
  status.scrollIntoView({ block: 'start' });
}

const count = (n: number) => (n === 1 ? msg.foundOne! : msg.found!.replace('{count}', String(n)));

const capped = (n: number) => (n === 50 ? msg.capped!.replace('{count}', '50') : `${count(n)}.`);

function describe(o: Outcome): string {
  if (o.kind === 'unknown-postal') return msg.unknownPostal!.replace('{fsa}', o.fsa);
  if (!o.results.length) return msg.none!;
  if (o.kind === 'postal') return `${capped(o.results.length)} ${msg.near!.replace('{fsa}', o.fsa)}`;
  return count(o.results.length);
}

async function run() {
  const q = input.value.trim();
  if (!q && !province.value && !position) {
    results.hidden = true;
    document.getElementById('head')!.classList.remove('searching');
    return;
  }
  results.hidden = false;
  document.getElementById('head')!.classList.add('searching');
  status.textContent = msg.loading!;
  try {
    const [rows, fsa] = await load();
    if (position) {
      const items = nearest(rows, position, province.value);
      show(items, `${capped(items.length)} ${msg.nearMe}`);
    } else {
      const outcome = search(rows, fsa, q, province.value);
      show(outcome.results, describe(outcome));
      if (!outcome.results.length) showHelp(outcome.kind === 'text' ? suggest(rows, q) : []);
    }
    reveal();
  } catch {
    show([], msg.failed!);
  }
}

function fromHash() {
  const params = new URLSearchParams(location.hash.slice(1));
  input.value = params.get('q') ?? '';
  province.value = params.get('p') ?? '';
  position = null;
  void run();
}

function toHash() {
  const params = new URLSearchParams();
  const q = input.value.trim();
  if (q) params.set('q', fsaOf(q) ? q.toUpperCase() : q);
  if (province.value) params.set('p', province.value);
  const hash = params.toString();
  if (hash === location.hash.slice(1)) void run();
  else location.hash = hash;
}

form.addEventListener('submit', (e) => { e.preventDefault(); position = null; toHash(); });
province.addEventListener('change', () => { if (position) void run(); else toHash(); });
more.addEventListener('click', () => {
  const next = list.children.length;
  append();
  list.children[next]?.querySelector('a')?.focus();
});
$('clear').addEventListener('click', () => {
  input.value = '';
  province.value = '';
  position = null;
  history.pushState(null, '', location.pathname);
  results.hidden = true;
  document.getElementById('head')!.classList.remove('searching');
  input.focus();
});
$('locate').addEventListener('click', () => {
  const failed = () => show([], msg.noLocation!);
  if (!navigator.geolocation) return failed();
  navigator.geolocation.getCurrentPosition((p) => {
    position = [p.coords.latitude, p.coords.longitude];
    input.value = '';
    void run();
  }, failed, { timeout: 10000 });
});
window.addEventListener('hashchange', fromHash);
window.addEventListener('popstate', fromHash);
form.hidden = false;
fromHash();
