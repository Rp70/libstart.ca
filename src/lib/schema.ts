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
  /** Postal code area, kept for distance when the full postal code is no longer reliable. */
  area?: string;
  phone?: string;
  website?: string;
  source: string;
  year: number;
  /** Set when the website (and, if `phone`, the phone number) were read on the library's own page. */
  checked?: { date: string; url: string; phone: boolean };
  /** Set when the website was found for this entry: the date and the official page that showed it. */
  websiteCheck?: { date: string; url: string };
}

/** A library organisation's website. Not tied to any one location. */
export interface Organisation {
  name: string;
  province: Province;
  city?: string;
  website: string;
  source: string;
  year: number;
}

export interface Dataset {
  organisations: Organisation[];
  sources: SourceInfo[];
  libraries: Library[];
}
