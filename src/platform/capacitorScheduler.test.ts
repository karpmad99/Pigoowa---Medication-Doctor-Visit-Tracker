import { describe, expect, it, vi } from 'vitest';

// A Capacitor plugin is a Proxy that answers EVERY property with a method, `then` included (as the real one in
// @capacitor/core does). Promises treat anything with a `then` as a promise, so a plugin returned from an async
// function never resolves. This fake behaves the same way.
const { notificationsPlugin } = vi.hoisted(() => {
  const methods: Record<string, () => Promise<unknown>> = {
    checkPermissions: () => Promise.resolve({ display: 'prompt' }),
    requestPermissions: () => Promise.resolve({ display: 'granted' }),
    checkExactNotificationSetting: () => Promise.resolve({ exact_alarm: 'denied' }),
  };
  const notificationsPlugin = new Proxy(
    {},
    {
      get: (_target, property: string) =>
        methods[property] ?? (() => new Promise<unknown>(() => undefined)),
    },
  );
  return { notificationsPlugin };
});

vi.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => true },
  registerPlugin: () => ({}),
}));
vi.mock('@capacitor/local-notifications', () => ({ LocalNotifications: notificationsPlugin }));

const { createReminderScheduler } = await import('./capacitorScheduler');

describe('the Android scheduler', () => {
  it('answers about the permission instead of waiting for ever on the plugin', async () => {
    const scheduler = createReminderScheduler();
    expect(scheduler.isSupported()).toBe(true);
    await expect(scheduler.checkPermission()).resolves.toBe('prompt');
    await expect(scheduler.canScheduleExact()).resolves.toBe(false);
    await expect(scheduler.requestPermission()).resolves.toBe('granted');
  });
});
