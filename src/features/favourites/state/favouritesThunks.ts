import type { AppThunk } from '@/store';
import { loadFavourites } from '../utils/favouritesStorage';
import { favouritesHydrated } from './favouritesSlice';

/** Fill the wishlist from MMKV for this user (after sign-in or a cold start). */
export const hydrateFavourites =
  (userId: number): AppThunk =>
  dispatch => {
    dispatch(favouritesHydrated({ userId, items: loadFavourites(userId) }));
  };
