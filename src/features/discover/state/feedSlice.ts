import { createEntityAdapter, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CountriesPage, CountrySummary } from '../types';

export type FeedMode = 'initial' | 'more' | 'refresh';

export const feedAdapter = createEntityAdapter<CountrySummary, string>({
  selectId: country => country.code, // one entity per country code: duplicates cannot exist
});

type FeedExtra = {
  status: 'idle' | 'loading' | 'refreshing' | 'ready' | 'error';
  loadingMore: boolean;
  error: string | null;
  loadMoreError: string | null;
  nextOffset: number;
  total: number | null;
  /** Bumped on every initial load or refresh, so late answers from an older load are ignored. */
  generation: number;
};

export const initialFeedExtra: FeedExtra = {
  status: 'idle',
  loadingMore: false,
  error: null,
  loadMoreError: null,
  nextOffset: 0,
  total: null,
  generation: 0,
};

const feedSlice = createSlice({
  name: 'feed',
  initialState: feedAdapter.getInitialState(initialFeedExtra),
  reducers: {
    pageRequested(state, action: PayloadAction<{ mode: FeedMode }>) {
      if (action.payload.mode === 'more') {
        state.loadingMore = true;
        state.loadMoreError = null;
        return;
      }
      state.generation += 1;
      state.loadingMore = false;
      state.loadMoreError = null;
      state.error = null;
      state.status = action.payload.mode === 'initial' ? 'loading' : 'refreshing';
    },
    pageReceived(
      state,
      action: PayloadAction<{ mode: FeedMode; generation: number; page: CountriesPage }>,
    ) {
      const { mode, generation, page } = action.payload;
      if (generation !== state.generation) return; // an older load finished late: ignore it

      if (mode === 'more') {
        feedAdapter.upsertMany(state, page.items); // same code twice = one entry
        state.loadingMore = false;
      } else {
        feedAdapter.setAll(state, page.items);
        state.status = 'ready';
      }
      state.nextOffset = page.offset + page.received;
      state.total = page.total;
      state.error = null;
    },
    pageFailed(
      state,
      action: PayloadAction<{ mode: FeedMode; generation: number; message: string }>,
    ) {
      const { mode, generation, message } = action.payload;
      if (generation !== state.generation) return;

      if (mode === 'more') {
        state.loadingMore = false;
        state.loadMoreError = message;
        return;
      }
      state.error = message;
      state.status = state.ids.length > 0 ? 'ready' : 'error'; // keep showing what we have
    },
    feedReset() {
      return feedAdapter.getInitialState(initialFeedExtra);
    },
  },
});

export const { pageRequested, pageReceived, pageFailed, feedReset } = feedSlice.actions;
export default feedSlice.reducer;
