export type CountrySummary = {
  code: string; // ISO 3166-1 alpha-2, e.g. "LK"
  name: string;
  region: string; // Africa | Americas | Asia | Europe | Oceania | Antarctic | Other
  capital?: string;
  population?: number;
  flag: string; // image URL
};

export type CountriesPage = {
  items: CountrySummary[];
  /** How many rows the list API returned (before any filtering). Drives the next offset. */
  received: number;
  total: number;
  offset: number;
};
