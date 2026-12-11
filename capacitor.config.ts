import type { CapacitorConfig } from '@capacitor/cli';

// The Android app: the same web application, built by `npm run build` and packed INTO the app (no server
// address), so it starts offline and the phone's alarm system can raise the reminders (docs/ANDROID.md).
const config: CapacitorConfig = {
  appId: 'pl.pigoowa',
  appName: 'Pigoowa',
  webDir: 'dist',
  android: {
    // Never let a page loaded from elsewhere run inside the app.
    allowMixedContent: false,
  },
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_pigoowa',
      iconColor: '#0f766e',
    },
  },
};

export default config;
