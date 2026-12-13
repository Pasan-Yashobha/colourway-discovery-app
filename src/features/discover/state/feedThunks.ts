import { PAGE_SIZE } from '@/api/config';
import { getErrorMessage } from '@/utils/errors';
import type { AppThunk } from '@/store';
import { discoverApi } from '../api/discoverApi';
import { pageFailed, pageReceived, pageRequested, type FeedMode } from './feedSlice';

/**
 * The one entry point for the list: first load, "load more" on scroll, and pull-to-refresh.
 * Guards live here, so onEndReached can fire as often as it likes without double requests.
 */
export const loadFeed =
  (mode: FeedMode): AppThunk<Promise<void>> =>
  async (dispatch, getState) => {
    const before = getState().feed;
    const hasMore = before.total !== null && before.nextOffset < before.total;

    if (mode === 'initial' && before.status !== 'idle' && before.status !== 'error') return;
    if (mode === 'refresh' && before.status === 'refreshing') return;
    if (mode === 'more') {
      const busy = before.loadingMore || before.status !== 'ready';
      if (busy || !hasMore) return;
    }

    dispatch(pageRequested({ mode }));
    const { generation } = getState().feed;
    const offset = mode === 'more' ? before.nextOffset : 0;

    const result = await dispatch(
      discoverApi.endpoints.getCountriesPage.initiate(
        { offset, limit: PAGE_SIZE },
        { forceRefetch: true, subscribe: false },
      ),
    );

    if (result.data) {
      dispatch(pageReceived({ mode, generation, page: result.data }));
    } else {
      dispatch(pageFailed({ mode, generation, message: getErrorMessage(result.error) }));
    }
  };
