import { createMMKV } from 'react-native-mmkv';

/** MMKV: fast, synchronous app data (not secrets). Tokens live in Keychain. */
export const storage = createMMKV();

export const StorageKeys = {
  THEME: 'theme.mode',
  USER: 'auth.user',
  favourites: (userId: number) => `favourites.${userId}`,
} as const;
