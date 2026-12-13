import Config from 'react-native-config';

// .env values are compiled into the app, so only public URLs live here (Session 4).
export const AUTH_BASE_URL = Config.AUTH_BASE_URL ?? 'https://dummyjson.com';
export const COUNTRY_LIST_URL =
  Config.COUNTRY_LIST_URL ?? 'https://api.first.org/data/v1/countries';
export const COUNTRY_DETAIL_URL = 'https://countries.dev';

export const API_TIMEOUT_MS = 10_000;
export const PAGE_SIZE = 24; // divisible by 2, 3 and 4 columns, so the last row is never ragged
