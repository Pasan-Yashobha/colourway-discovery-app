import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';
import { storage, StorageKeys } from '@/services/storage';
import { palettes, type Palette, type ThemeMode } from './tokens';

type ThemeContextValue = {
  mode: ThemeMode;
  colors: Palette;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function loadSavedMode(): ThemeMode | null {
  const saved = storage.getString(StorageKeys.THEME);
  return saved === 'light' || saved === 'dark' ? saved : null;
}

/** Starts from the device setting; the Profile switch overrides it and is remembered. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [override, setOverride] = useState<ThemeMode | null>(loadSavedMode);
  const mode: ThemeMode = override ?? (systemScheme === 'dark' ? 'dark' : 'light');

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = mode === 'dark' ? 'light' : 'dark';
    setOverride(next);
    storage.set(StorageKeys.THEME, next);
  }, [mode]);

  const value = useMemo(
    () => ({ mode, colors: palettes[mode], toggleTheme }),
    [mode, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
