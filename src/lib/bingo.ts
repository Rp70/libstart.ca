// Saved squares, in this browser only. Storage can be blocked or hold junk: never let that break the card.
export const storageKey = (card: string) => `libstart-bingo-${card}`;

export function parseDone(raw: string | null, ids: string[]): Set<string> {
  try {
    const value: unknown = JSON.parse(raw ?? '[]');
    return new Set(Array.isArray(value) ? ids.filter((id) => value.includes(id)) : []);
  } catch {
    return new Set();
  }
}

/** Splits text into lines no wider than `max`, for the downloaded picture. */
export function wrapText(text: string, max: number, measure: (s: string) => number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(next) > max) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  return [...lines, line];
}
