import { Capacitor } from '@capacitor/core';

// Registers /sw.js so the installed app ("Add to home screen") works offline.
// Production builds only: in development a service worker would serve stale files and confuse hot reload.
// Not inside the Android app (Capacitor): its files are packed into the app, so they are always there.
export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  if (Capacitor.isNativePlatform()) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // The app works without it; offline start is simply unavailable.
    });
  });
}
