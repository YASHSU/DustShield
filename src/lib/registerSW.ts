/**
 * Registers /sw.js in production builds. When a new version finishes installing
 * it fires `dustshield:update` so the UI can offer a one-tap reload.
 */
export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;

  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });

      const announce = (worker: ServiceWorker | null) => {
        if (worker && navigator.serviceWorker.controller) {
          window.dispatchEvent(new CustomEvent('dustshield:update', { detail: worker }));
        }
      };

      if (reg.waiting) announce(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const worker = reg.installing;
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'installed') announce(worker);
        });
      });

      // Check for a new version when the app comes back to the foreground.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') void reg.update();
      });

      // Reload only when an update replaces a running worker, not on the very first install.
      const hadController = navigator.serviceWorker.controller != null;
      let reloading = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (reloading || !hadController) return;
        reloading = true;
        window.location.reload();
      });
    } catch {
      /* The site still works without offline support. */
    }
  });
}
