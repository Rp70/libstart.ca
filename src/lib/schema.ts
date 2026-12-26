export const PROVINCES = ['AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT', 'NU', 'ON', 'PE', 'QC', 'SK', 'YT'] as const;
export type Province = (typeof PROVINCES)[number];

export interface SourceInfo {
  id: string;
  name: string;
  url: string;
  licence: string;
  licenceUrl: string;
  /** Year of the source data */
  year: number;
  /** Date we retrieved the source (YYYY-MM-DD) */
  retrieved: string;
}

export interface Library {
  /** URL slug, unique within a province */
  slug: string;
  name: string;
  system?: string;
  type: 'system' | 'branch';
  province: Province;
  city?: string;
  address?: string;
  postalCode?: string;
  phone?: string;
  website?: string;
  source: string;
  year: number;
  /** Contact from the organisation's own record, for a location that has no website. */
  organisation?: { name: string; website: string; source: string; year: number };
}

export interface Dataset {
  sources: SourceInfo[];
  libraries: Library[];
}
