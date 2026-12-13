import { storage, StorageKeys } from '@/services/storage';
import type { Favourite } from '../state/favouritesSlice';

export function isStoredFavourite(value: unknown): value is Favourite {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<Favourite>;
  return (
    typeof item.code === 'string' &&
    typeof item.name === 'string' &&
    typeof item.region === 'string' &&
    typeof item.flag === 'string' &&
    typeof item.savedAt === 'number'
  );
}

/** Never trust stored data (Session 3): parse defensively and drop anything malformed. */
export function parseStoredFavourites(raw: string | undefined): Favourite[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isStoredFavourite) : [];
  } catch {
    return [];
  }
}

export function loadFavourites(userId: number): Favourite[] {
  return parseStoredFavourites(storage.getString(StorageKeys.favourites(userId)));
}

export function saveFavourites(userId: number, items: Favourite[]): void {
  storage.set(StorageKeys.favourites(userId), JSON.stringify(items));
}
