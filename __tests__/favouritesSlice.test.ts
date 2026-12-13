import favouritesReducer, {
  favouritesCleared,
  favouritesHydrated,
  toggleFavourite,
  type Favourite,
} from '@/features/favourites/state/favouritesSlice';
import { parseStoredFavourites } from '@/features/favourites/utils/favouritesStorage';
import type { CountrySummary } from '@/features/discover/types';

const lk: CountrySummary = { code: 'LK', name: 'Sri Lanka', region: 'Asia', flag: 'https://x/lk.png' };
const jp: CountrySummary = { code: 'JP', name: 'Japan', region: 'Asia', flag: 'https://x/jp.png' };

const empty = favouritesReducer(undefined, { type: 'init' });

describe('favouritesSlice', () => {
  test('adds a country, newest first', () => {
    let state = favouritesReducer(empty, toggleFavourite({ country: lk, now: 1 }));
    state = favouritesReducer(state, toggleFavourite({ country: jp, now: 2 }));
    expect(state.items.map(item => item.code)).toEqual(['JP', 'LK']);
  });

  test('toggling the same country again removes it', () => {
    let state = favouritesReducer(empty, toggleFavourite({ country: lk, now: 1 }));
    state = favouritesReducer(state, toggleFavourite({ country: lk, now: 2 }));
    expect(state.items).toHaveLength(0);
  });

  test('hydrate sets the owner and the saved list; clear empties both', () => {
    const saved: Favourite[] = [{ ...lk, savedAt: 5 }];
    let state = favouritesReducer(empty, favouritesHydrated({ userId: 7, items: saved }));
    expect(state).toEqual({ userId: 7, items: saved });
    state = favouritesReducer(state, favouritesCleared());
    expect(state).toEqual({ userId: null, items: [] });
  });
});

describe('parseStoredFavourites', () => {
  test('returns [] for missing or corrupt data', () => {
    expect(parseStoredFavourites(undefined)).toEqual([]);
    expect(parseStoredFavourites('{not json')).toEqual([]);
    expect(parseStoredFavourites('{"a":1}')).toEqual([]);
  });

  test('keeps valid items and drops malformed ones', () => {
    const raw = JSON.stringify([{ ...lk, savedAt: 1 }, { code: 'XX' }, 42]);
    expect(parseStoredFavourites(raw).map(item => item.code)).toEqual(['LK']);
  });
});
