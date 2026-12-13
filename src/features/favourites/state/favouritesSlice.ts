import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CountrySummary } from '@/features/discover/types';

export type Favourite = CountrySummary & { savedAt: number };

export type FavouritesState = {
  /** Whose wishlist this is. Null while signed out, so nothing is written to storage. */
  userId: number | null;
  items: Favourite[];
};

const initialState: FavouritesState = { userId: null, items: [] };

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    favouritesHydrated(state, action: PayloadAction<{ userId: number; items: Favourite[] }>) {
      state.userId = action.payload.userId;
      state.items = action.payload.items;
    },
    /** Add if missing, remove if present. Newest first. */
    toggleFavourite(state, action: PayloadAction<{ country: CountrySummary; now: number }>) {
      const { country, now } = action.payload;
      const index = state.items.findIndex(item => item.code === country.code);
      if (index >= 0) {
        state.items.splice(index, 1);
      } else {
        state.items.unshift({ ...country, savedAt: now });
      }
    },
    favouritesCleared(state) {
      state.userId = null;
      state.items = [];
    },
  },
});

export const { favouritesHydrated, toggleFavourite, favouritesCleared } = favouritesSlice.actions;
export default favouritesSlice.reducer;
