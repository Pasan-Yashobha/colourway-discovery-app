import type { CountriesPage, CountrySummary } from '../types';

/** Raw shape of one row from the list API (api.first.org). */
export type ListRow = { code: string; name: string; region: string };

/** Raw fields we ask the detail API (restcountries.com) for in a batch. */
export type EnrichmentRow = {
  cca2?: string;
  name?: { common?: string };
  region?: string;
  capital?: string[];
  population?: number;
  flags?: { png?: string };
};

export type ListPage = { total: number; received: number; rows: ListRow[] };

/** Map the many region labels the APIs use onto the six colours we draw with. */
export function normalizeRegion(region: string | undefined): string {
  const value = (region ?? '').toLowerCase();
  if (value.includes('antarc')) return 'Antarctic';
  if (value.includes('america') || value.includes('caribbean')) return 'Americas';
  if (value.includes('asia') || value.includes('middle east')) return 'Asia';
  if (value.includes('europe')) return 'Europe';
  if (value.includes('africa')) return 'Africa';
  if (value.includes('oceania') || value.includes('pacific')) return 'Oceania';
  return 'Other';
}

export function flagUrl(code: string): string {
  return `https://flagcdn.com/w320/${code.toLowerCase()}.png`;
}

/** Returns null when the response is not the shape we expect. */
export function parseListPage(json: unknown): ListPage | null {
  if (!json || typeof json !== 'object') return null;
  const body = json as { status?: unknown; total?: unknown; data?: unknown };
  if (body.status !== 'OK' || typeof body.total !== 'number') return null;
  if (!body.data || typeof body.data !== 'object' || Array.isArray(body.data)) return null;

  const rows: ListRow[] = [];
  for (const [code, value] of Object.entries(body.data as Record<string, unknown>)) {
    const row = value as { country?: unknown; region?: unknown } | null;
    if (row && typeof row.country === 'string') {
      rows.push({
        code: code.toUpperCase(),
        name: row.country,
        region: typeof row.region === 'string' ? row.region : '',
      });
    }
  }
  return { total: body.total, received: Object.keys(body.data).length, rows };
}

/** Combine a list row with whatever the detail API told us. Missing data falls back safely. */
export function mergeCountry(row: ListRow, extra?: EnrichmentRow): CountrySummary {
  return {
    code: row.code,
    name: extra?.name?.common ?? row.name,
    region: normalizeRegion(extra?.region ?? row.region),
    capital: extra?.capital?.[0],
    population: extra?.population,
    flag: extra?.flags?.png ?? flagUrl(row.code),
  };
}

export function buildPage(list: ListPage, offset: number, extras: EnrichmentRow[]): CountriesPage {
  const byCode = new Map<string, EnrichmentRow>();
  for (const extra of extras) {
    if (extra.cca2) byCode.set(extra.cca2.toUpperCase(), extra);
  }
  return {
    items: list.rows.map(row => mergeCountry(row, byCode.get(row.code))),
    received: list.received,
    total: list.total,
    offset,
  };
}
