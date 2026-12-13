import type { EnhancedStore } from '@reduxjs/toolkit';
import { saveFavourites } from '@/features/favourites/utils/favouritesStorage';
import type { FavouritesState } from '@/features/favourites/state/favouritesSlice';

/** Save the wishlist to MMKV whenever it changes (and only for a signed-in user). */
export function startFavouritesPersistence(
  store: EnhancedStore<{ favourites: FavouritesState }>,
): () => void {
  let previous = store.getState().favourites.items;
  return store.subscribe(() => {
    const { userId, items } = store.getState().favourites;
    if (items === previous) return;
    previous = items;
    if (userId !== null) saveFavourites(userId, items);
  });
}
