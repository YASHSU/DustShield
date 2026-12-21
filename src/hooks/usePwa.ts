import { useCallback, useEffect, useSyncExternalStore } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferred: BeforeInstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

if (typeof window !== 'undefined') {
  // Chrome / Edge / Samsung Internet on Android and desktop fire this when the app is installable.
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as BeforeInstallPromptEvent;
    emit();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    deferred = null;
    emit();
  });
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const isStandalone = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);

/** iPhone / iPad Safari: no install prompt, the user adds it from the Share menu. */
export const isIos = () => {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  return /iphone|ipad|ipod/i.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1);
};

export function usePwaInstall() {
  const canPrompt = useSyncExternalStore(subscribe, () => deferred != null);
  const justInstalled = useSyncExternalStore(subscribe, () => installed);
  const standalone = isStandalone() || justInstalled;

  const install = useCallback(async () => {
    if (!deferred) return 'unavailable' as const;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    deferred = null;
    emit();
    return outcome;
  }, []);

  return { canPrompt, standalone, ios: isIos() && !standalone, install };
}

export function useOnlineStatus() {
  const online = useSyncExternalStore(
    (fn) => {
      window.addEventListener('online', fn);
      window.addEventListener('offline', fn);
      return () => {
        window.removeEventListener('online', fn);
        window.removeEventListener('offline', fn);
      };
    },
    () => navigator.onLine,
  );
  return online;
}

/** Adds an `is-standalone` class so CSS can tune the installed app. */
export function useStandaloneClass() {
  useEffect(() => {
    document.documentElement.classList.toggle('is-standalone', isStandalone());
  }, []);
}
