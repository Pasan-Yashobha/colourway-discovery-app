import { baseApi } from '@/api/baseApi';
import { API_ERRORS } from '@/api/constants';
import { COUNTRY_DETAIL_URL, COUNTRY_LIST_URL } from '@/api/config';
import type { CountriesPage } from '../types';
import { buildPage, parseListPage, type EnrichmentRow } from '../utils/countryMappers';

export type PageRequest = { offset: number; limit: number };

export const discoverApi = baseApi.injectEndpoints({
  endpoints: build => ({
    /**
     * One page of countries. Two calls: the list API gives names and regions in real
     * server-side pages; the detail API adds flags, capitals and populations for just
     * those codes. If the second call fails the page still shows, with fallback flags.
     */
    getCountriesPage: build.query<CountriesPage, PageRequest>({
      async queryFn({ offset, limit }, _api, _extra, fetchWithBQ) {
        const listResult = await fetchWithBQ(`${COUNTRY_LIST_URL}?limit=${limit}&offset=${offset}`);
        if (listResult.error) return { error: listResult.error };

        const list = parseListPage(listResult.data);
        if (!list) {
          return { error: { status: 'CUSTOM_ERROR' as const, error: API_ERRORS.badResponse } };
        }

        let extras: EnrichmentRow[] = [];
        if (list.rows.length > 0) {
          const codes = list.rows.map(row => row.code).join(',');
          const detail = await fetchWithBQ(
            `${COUNTRY_DETAIL_URL}/alpha?codes=${codes}&fields=cca2,name,region,capital,population,flags`,
          );
          if (!detail.error && Array.isArray(detail.data)) {
            extras = detail.data as EnrichmentRow[];
          }
        }
        return { data: buildPage(list, offset, extras) };
      },
    }),
  }),
});
