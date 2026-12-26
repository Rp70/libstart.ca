import { en, type Dict } from './en';
import { fr } from './fr';

export const LANGS = ['en', 'fr'] as const;
export type Lang = (typeof LANGS)[number];
export const dict: Record<Lang, Dict> = { en, fr };
export type { Dict };

export const fill = (text: string, values: Record<string, string | number>): string =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));

export const langPaths = () => LANGS.map((lang) => ({ params: { lang } }));
