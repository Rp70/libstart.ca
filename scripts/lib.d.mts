import type { Dataset, Library } from '../src/lib/schema';
export function parseCsv(text: string): Record<string, string>[];
export function slugify(s: string): string;
export function cleanWebsite(url: string, status?: string): string | undefined;
export function buildDataset(records: Record<string, string>[], retrieved: string, cityCorrections?: Record<string, string>[], official?: Record<string, string>[]): Dataset;
export function buildIndex(libraries: Library[], fsa: Record<string, [number, number]>): (string | number | null)[][];
