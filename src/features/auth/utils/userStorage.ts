import { storage, StorageKeys } from '@/services/storage';
import type { AuthUser } from '../types';

function isStoredUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== 'object') return false;
  const user = value as Partial<AuthUser>;
  return (
    typeof user.id === 'number' &&
    typeof user.username === 'string' &&
    typeof user.email === 'string' &&
    typeof user.firstName === 'string' &&
    typeof user.lastName === 'string'
  );
}

/** The profile is not secret, so it lives in MMKV; the tokens never do. */
export function saveUser(user: AuthUser): void {
  storage.set(StorageKeys.USER, JSON.stringify(user));
}

export function loadUser(): AuthUser | null {
  const raw = storage.getString(StorageKeys.USER);
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isStoredUser(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function clearUser(): void {
  storage.remove(StorageKeys.USER);
}
