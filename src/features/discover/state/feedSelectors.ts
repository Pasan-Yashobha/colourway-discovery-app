import type { RootState } from '@/store';
import { feedAdapter } from './feedSlice';

const selectors = feedAdapter.getSelectors((state: RootState) => state.feed);

export const selectFeedCountries = selectors.selectAll;
export const selectFeed = (state: RootState) => state.feed;
export const selectHasMore = (state: RootState) =>
  state.feed.total !== null && state.feed.nextOffset < state.feed.total;
