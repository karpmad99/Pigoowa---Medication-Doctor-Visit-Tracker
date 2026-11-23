// Registers /sw.js so the installed app (Android TWA / "Add to home screen") works offline.
// Production builds only: in development a service worker would serve stale files and confuse hot reload.
export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // The app works without it; offline start is simply unavailable.
    });
  });
}
