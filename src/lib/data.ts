import raw from '../data/libraries.json';
import type { Dataset } from './schema';

export const dataset = raw as Dataset;
export const libraries = dataset.libraries;
export const sourceById = new Map(dataset.sources.map((s) => [s.id, s]));
