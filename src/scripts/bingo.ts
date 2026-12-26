import { parseDone, storageKey, wrapText } from '../lib/bingo';

const root = document.getElementById('bingo')!;
const choose = document.getElementById('bingo-choose')!;
const msg = JSON.parse(root.dataset.messages!) as { progress: string; won: string; wasReset: string; title: string };
const sections = [...root.querySelectorAll<HTMLElement>('.bingo-card')];

const read = (key: string) => {
  try { return localStorage.getItem(key); } catch { return null; }
};
const write = (key: string, value: string) => {
  try { localStorage.setItem(key, value); } catch { /* storage blocked: the card still works until reload */ }
};

function download(name: string, id: string, squares: HTMLButtonElement[]) {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 900;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const font = (px: number, weight = 400) => (ctx.font = `${weight} ${px}px "Public Sans Variable", system-ui, sans-serif`);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 800, 900);
  ctx.fillStyle = '#0b4f8a';
  ctx.fillRect(0, 0, 800, 80);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  font(32, 800);
  ctx.fillText(name, 400, 52, 760);
  squares.forEach((square, i) => {
    const x = 50 + (i % 5) * 140;
    const y = 120 + Math.floor(i / 5) * 140;
    const done = square.getAttribute('aria-pressed') === 'true';
    ctx.fillStyle = done ? '#f4c95d' : '#ffffff';
    ctx.fillRect(x, y, 130, 130);
    ctx.strokeStyle = '#4a5468';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, 130, 130);
    ctx.fillStyle = '#14213d';
    if (done) {
      font(30, 800);
      ctx.fillText('✓', x + 65, y + 32);
    }
    font(13);
    const lines = wrapText(square.querySelector('.label')!.textContent!.trim(), 114, (s) => ctx.measureText(s).width);
    const top = y + 72 - (lines.length - 1) * 8;
    lines.forEach((line, n) => ctx.fillText(line, x + 65, top + n * 16, 122));
  });
  const link = document.createElement('a');
  link.download = `library-bingo-${id}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

for (const section of sections) {
  const id = section.dataset.card!;
  const squares = [...section.querySelectorAll<HTMLButtonElement>('.bingo-square')];
  const done = parseDone(read(storageKey(id)), squares.map((s) => s.dataset.id!));
  const progressText = section.querySelector('.progress-text')!;
  const bar = section.querySelector('progress')!;
  const won = section.querySelector<HTMLElement>('.won')!;
  const note = section.querySelector('.reset-note')!;
  const render = () => {
    for (const s of squares) s.setAttribute('aria-pressed', String(done.has(s.dataset.id!)));
    progressText.textContent = msg.progress.replace('{done}', String(done.size)).replace('{total}', String(squares.length));
    bar.value = done.size;
    const all = done.size === squares.length;
    won.textContent = all ? msg.won : '';
    won.hidden = !all;
  };
  const save = () => write(storageKey(id), JSON.stringify([...done]));
  for (const square of squares) {
    square.addEventListener('click', () => {
      const key = square.dataset.id!;
      if (!done.delete(key)) done.add(key);
      note.textContent = '';
      save();
      render();
    });
  }
  section.querySelector('.reset')!.addEventListener('click', () => {
    done.clear();
    save();
    render();
    note.textContent = msg.wasReset;
  });
  section.querySelector('.download')!.addEventListener('click', () => download(section.querySelector('h2')!.textContent!, id, squares));
  render();
}

/** The chosen card is in the URL, so Back returns to the choice. */
function route(focus: boolean) {
  const id = location.hash.slice(1);
  const section = sections.find((s) => s.dataset.card === id);
  choose.hidden = Boolean(section);
  for (const s of sections) s.hidden = s !== section;
  if (focus && section) section.querySelector('h2')!.focus();
  else if (focus && id === 'choose') choose.querySelector('a')!.focus();
}
window.addEventListener('hashchange', () => route(true));
root.hidden = false;
route(false);
