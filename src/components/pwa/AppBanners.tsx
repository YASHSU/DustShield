import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, PlusSquare, RefreshCw, Share, WifiOff, X } from 'lucide-react';
import { BrandLogo } from '../common';
import { SPRING } from '../motionPresets';
import { useOnlineStatus, usePwaInstall } from '../../hooks/usePwa';

const DISMISS_KEY = 'dustshield-install-dismissed';
const DISMISS_DAYS = 14;

const recentlyDismissed = () => {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY) ?? 0);
    return Date.now() - at < DISMISS_DAYS * 86400000;
  } catch {
    return false;
  }
};

/** Steps for iPhone and iPad, where Safari has no install button. */
export const IosInstallSteps: React.FC = () => (
  <ol className="space-y-2 text-sm">
    <li className="flex items-center gap-2"><span className="grid h-6 w-6 place-items-center rounded-full bg-muted text-xs font-bold">1</span> Tap <Share className="h-4 w-4" aria-label="Share" /> <strong>Share</strong> in Safari’s toolbar</li>
    <li className="flex items-center gap-2"><span className="grid h-6 w-6 place-items-center rounded-full bg-muted text-xs font-bold">2</span> Choose <PlusSquare className="h-4 w-4" aria-hidden="true" /> <strong>Add to Home Screen</strong></li>
    <li className="flex items-center gap-2"><span className="grid h-6 w-6 place-items-center rounded-full bg-muted text-xs font-bold">3</span> Tap <strong>Add</strong>. DustShield opens full screen like an app.</li>
  </ol>
);

/** Card that slides up from the bottom offering to install the app. */
export const InstallBanner: React.FC = () => {
  const { canPrompt, standalone, ios, install } = usePwaInstall();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (standalone || recentlyDismissed() || (!canPrompt && !ios)) {
      setVisible(false);
      return;
    }
    const id = window.setTimeout(() => setVisible(true), 3500);
    return () => window.clearTimeout(id);
  }, [canPrompt, ios, standalone]);

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          aria-label="Install DustShield"
          className="fixed z-1300 inset-x-3 bottom-[calc(var(--tabbar-h)+var(--safe-bottom)+12px)] lg:bottom-6 lg:left-auto lg:right-6 lg:w-96 rounded-3xl border border-border bg-popover p-4 shadow-2xl print:hidden"
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        >
          <button onClick={dismiss} className="press absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full hover:bg-accent cursor-pointer" aria-label="Dismiss"><X className="h-4 w-4" /></button>
          <div className="flex items-center gap-3 pr-8">
            <BrandLogo size={48} decorative />
            <div>
              <p className="font-extrabold">Get the DustShield app</p>
              <p className="text-xs text-muted-foreground">Home-screen icon, full-screen view and offline access to your last readings.</p>
            </div>
          </div>
          {ios ? (
            <div className="mt-4 rounded-2xl bg-muted/60 p-3"><IosInstallSteps /></div>
          ) : (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={async () => { const r = await install(); if (r !== 'accepted') dismiss(); else setVisible(false); }}
              className="mt-4 flex w-full items-center justify-center gap-2 h-12 rounded-2xl bg-primary text-primary-foreground font-bold cursor-pointer"
            >
              <Download className="h-4.5 w-4.5" /> Install app
            </motion.button>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

export const OfflineBanner: React.FC = () => {
  const online = useOnlineStatus();
  return (
    <AnimatePresence>
      {!online && (
        <motion.div
          role="status"
          className="fixed z-1400 left-1/2 top-[calc(var(--safe-top)+10px)] flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-xs font-bold text-background shadow-xl"
          initial={{ y: -60, x: '-50%', opacity: 0 }}
          animate={{ y: 0, x: '-50%', opacity: 1 }}
          exit={{ y: -60, x: '-50%', opacity: 0 }}
          transition={SPRING}
        >
          <WifiOff className="h-4 w-4" aria-hidden="true" /> You’re offline. Showing saved data.
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/** Shown when a new version of the app has downloaded in the background. */
export const UpdateBanner: React.FC = () => {
  const [worker, setWorker] = useState<ServiceWorker | null>(null);
  useEffect(() => {
    const on = (e: Event) => setWorker((e as CustomEvent<ServiceWorker>).detail);
    window.addEventListener('dustshield:update', on);
    return () => window.removeEventListener('dustshield:update', on);
  }, []);
  return (
    <AnimatePresence>
      {worker && (
        <motion.div
          role="status"
          className="fixed z-1400 inset-x-3 lg:inset-x-auto lg:right-6 bottom-[calc(var(--tabbar-h)+var(--safe-bottom)+12px)] lg:bottom-6 flex items-center gap-3 rounded-2xl bg-foreground p-3 pl-4 text-background shadow-2xl"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={SPRING}
        >
          <span className="text-sm font-semibold">A new version of DustShield is ready.</span>
          <button onClick={() => worker.postMessage('SKIP_WAITING')} className="press ml-auto flex items-center gap-1.5 rounded-xl bg-background px-3 py-2 text-xs font-bold text-foreground cursor-pointer">
            <RefreshCw className="h-3.5 w-3.5" /> Update
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
