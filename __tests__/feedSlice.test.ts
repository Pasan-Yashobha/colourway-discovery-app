import feedReducer, {
  feedAdapter,
  feedReset,
  pageFailed,
  pageReceived,
  pageRequested,
} from '@/features/discover/state/feedSlice';
import type { CountriesPage, CountrySummary } from '@/features/discover/types';

const country = (code: string): CountrySummary => ({
  code,
  name: `Country ${code}`,
  region: 'Europe',
  flag: `https://x/${code}.png`,
});

const page = (codes: string[], offset: number, total = 6): CountriesPage => ({
  items: codes.map(country),
  received: codes.length,
  total,
  offset,
});

const initial = feedReducer(undefined, { type: 'init' });
const ids = (state: typeof initial) => state.ids as string[];

function loaded() {
  let state = feedReducer(initial, pageRequested({ mode: 'initial' }));
  state = feedReducer(state, pageReceived({ mode: 'initial', generation: state.generation, page: page(['A', 'B', 'C'], 0) }));
  return state;
}

describe('feed infinite scroll', () => {
  test('the first page replaces the list and records the next offset', () => {
    const state = loaded();
    expect(ids(state)).toEqual(['A', 'B', 'C']);
    expect(state.nextOffset).toBe(3);
    expect(state.status).toBe('ready');
  });

  test('loading more appends in order', () => {
    let state = loaded();
    state = feedReducer(state, pageRequested({ mode: 'more' }));
    expect(state.loadingMore).toBe(true);
    state = feedReducer(state, pageReceived({ mode: 'more', generation: state.generation, page: page(['D', 'E'], 3) }));
    expect(ids(state)).toEqual(['A', 'B', 'C', 'D', 'E']);
    expect(state.loadingMore).toBe(false);
  });

  test('never creates duplicates when a page overlaps', () => {
    let state = loaded();
    state = feedReducer(state, pageReceived({ mode: 'more', generation: state.generation, page: page(['C', 'D'], 3) }));
    expect(ids(state)).toEqual(['A', 'B', 'C', 'D']);
    expect(new Set(ids(state)).size).toBe(ids(state).length);
  });

  test('pull-to-refresh swaps in fresh data and keeps the old list while loading', () => {
    let state = loaded();
    state = feedReducer(state, pageRequested({ mode: 'refresh' }));
    expect(state.status).toBe('refreshing');
    expect(ids(state)).toEqual(['A', 'B', 'C']);
    state = feedReducer(state, pageReceived({ mode: 'refresh', generation: state.generation, page: page(['X', 'Y'], 0) }));
    expect(ids(state)).toEqual(['X', 'Y']);
    expect(state.nextOffset).toBe(2);
  });

  test('ignores a "load more" answer that arrives after a refresh started', () => {
    let state = loaded();
    const staleGeneration = state.generation;
    state = feedReducer(state, pageRequested({ mode: 'refresh' }));
    state = feedReducer(state, pageReceived({ mode: 'more', generation: staleGeneration, page: page(['D'], 3) }));
    expect(ids(state)).toEqual(['A', 'B', 'C']);
  });

  test('a failed "load more" keeps the list and offers a retry message', () => {
    let state = loaded();
    state = feedReducer(state, pageRequested({ mode: 'more' }));
    state = feedReducer(state, pageFailed({ mode: 'more', generation: state.generation, message: 'offline' }));
    expect(state.loadMoreError).toBe('offline');
    expect(state.loadingMore).toBe(false);
    expect(ids(state)).toHaveLength(3);
  });

  test('a failed first load shows the error state; a failed refresh keeps the list', () => {
    let state = feedReducer(initial, pageRequested({ mode: 'initial' }));
    state = feedReducer(state, pageFailed({ mode: 'initial', generation: state.generation, message: 'down' }));
    expect(state.status).toBe('error');

    let withData = loaded();
    withData = feedReducer(withData, pageRequested({ mode: 'refresh' }));
    withData = feedReducer(withData, pageFailed({ mode: 'refresh', generation: withData.generation, message: 'down' }));
    expect(withData.status).toBe('ready');
    expect(withData.error).toBe('down');
  });

  test('feedReset returns to the initial state', () => {
    expect(feedReducer(loaded(), feedReset())).toEqual(feedAdapter.getInitialState({
      status: 'idle', loadingMore: false, error: null, loadMoreError: null, nextOffset: 0, total: null, generation: 0,
    }));
  });
});
