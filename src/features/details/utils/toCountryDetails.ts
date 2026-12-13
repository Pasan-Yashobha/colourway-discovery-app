
import { flagUrl, normalizeRegion } from '@/features/discover/utils/countryMappers';
import type { CountryDetails } from '../types';

type RawCountry = {
  alpha2Code?: string;
  name?: string;
  region?: string;
  capital?: string;
  population?: number;
  area?: number;
  languages?: Array<{ name?: string }>;
  currencies?: Array<{
    name?: string;
    symbol?: string;
  }>;
  timezones?: string[];
  flags?: {
    png?: string;
    svg?: string;
  };
};

export function toCountryDetails(
  raw: unknown,
  requestedCode: string,
): CountryDetails | null {
  const country = (Array.isArray(raw) ? raw[0] : raw) as
    | RawCountry
    | undefined;

  if (
    !country ||
    typeof country !== 'object' ||
    typeof country.name !== 'string'
  ) {
    return null;
  }

  const code = (country.alpha2Code ?? requestedCode).toUpperCase();

  return {
    code,
    name: country.name,
    officialName: country.name,
    region: normalizeRegion(country.region),
    capital: country.capital ? [country.capital] : [],
    population: country.population,
    area: country.area,
    languages: (country.languages ?? [])
      .map(language => language.name)
      .filter((name): name is string => Boolean(name)),
    currencies: (country.currencies ?? []).map(currency =>
      currency.symbol
        ? `${currency.name ?? 'Currency'} (${currency.symbol})`
        : currency.name ?? 'Currency',
    ),
    timezones: country.timezones ?? [],
    flag: country.flags?.png ?? country.flags?.svg ?? flagUrl(code),
  };
}
