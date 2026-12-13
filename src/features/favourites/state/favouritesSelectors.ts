import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '@/store';

export const selectFavourites = (state: RootState) => state.favourites.items;
export const selectFavouriteCount = (state: RootState) => state.favourites.items.length;
export const selectIsFavourite = (state: RootState, code: string) =>
  state.favourites.items.some(item => item.code === code);

/** A Set built once per change, so list cards can ask "is this saved?" cheaply. */
export const selectSavedCodes = createSelector([selectFavourites], items => {
  return new Set(items.map(item => item.code));
});
