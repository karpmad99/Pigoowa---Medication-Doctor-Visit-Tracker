import { Capacitor } from '@capacitor/core';

/** True inside the Android app, false on the website. The app is the real thing; the website is the demonstration. */
export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform();
}
