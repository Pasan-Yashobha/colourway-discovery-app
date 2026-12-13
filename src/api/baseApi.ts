import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API_TIMEOUT_MS, AUTH_BASE_URL } from './config';

/**
 * One base API; every feature injects its own endpoints (Session 3).
 * Endpoints pass absolute URLs because this app talks to three hosts.
 * The bearer token is only attached to requests for our auth host.
 */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    timeout: API_TIMEOUT_MS,
    prepareHeaders: (headers, { getState, arg }) => {
      const url = typeof arg === 'string' ? arg : arg.url;
      const { auth } = getState() as { auth: { token: string | null } };
      if (auth.token && url.startsWith(AUTH_BASE_URL)) {
        headers.set('Authorization', `Bearer ${auth.token}`);
      }
      return headers;
    },
  }),
  endpoints: () => ({}),
});
