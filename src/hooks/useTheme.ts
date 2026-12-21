import { useCallback, useSyncExternalStore } from 'react';
import { getStoredTheme, setStoredTheme, Theme } from '../utils/theme';

const listeners = new Set<() => void>();
let current: Theme = getStoredTheme();

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/** One theme state shared by every toggle in the app. */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, () => current);
  const setTheme = useCallback((next: Theme) => {
    current = next;
    setStoredTheme(next);
    const meta = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
    meta.forEach((m) => m.setAttribute('content', next === 'dark' ? '#181713' : '#F6F5F0'));
    listeners.forEach((l) => l());
  }, []);
  return { theme, isDark: theme === 'dark', setTheme, toggle: () => setTheme(current === 'dark' ? 'light' : 'dark') };
}
