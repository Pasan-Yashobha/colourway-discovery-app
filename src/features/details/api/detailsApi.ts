import { baseApi } from '@/api/baseApi';
import { API_ERRORS } from '@/api/constants';
import { COUNTRY_DETAIL_URL } from '@/api/config';
import type { CountryDetails } from '../types';
import { toCountryDetails } from '../utils/toCountryDetails';

const FIELDS = 'cca2,name,region,capital,population,area,languages,currencies,timezones,flags';

export const detailsApi = baseApi.injectEndpoints({
  endpoints: build => ({
    // Keyed by country code, so RTK Query caches each country and reopening it is instant.
    getCountryByCode: build.query<CountryDetails, string>({
      query: code => `${COUNTRY_DETAIL_URL}/alpha/${encodeURIComponent(code)}?fields=${FIELDS}`,
      transformResponse: (raw: unknown, _meta, code): CountryDetails => {
        const details = toCountryDetails(raw, code);
        if (!details) {
          throw { status: 'CUSTOM_ERROR', error: API_ERRORS.badResponse };
        }
        return details;
      },
    }),
  }),
});

export const { useGetCountryByCodeQuery } = detailsApi;
