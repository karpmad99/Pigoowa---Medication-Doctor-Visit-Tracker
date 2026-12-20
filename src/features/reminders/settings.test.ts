import { describe, expect, it, vi } from 'vitest';
import { createFakeStorage } from '@/test/fakeStorage';
import {
  createReminderSettingsStore,
  DEFAULT_REMINDER_SETTINGS,
  parseReminderSettings,
  REMINDER_SETTINGS_KEY,
} from './settings';

describe('parseReminderSettings', () => {
  it('uses the defaults for nothing, for damage and for the wrong shape', () => {
    expect(parseReminderSettings(null)).toEqual(DEFAULT_REMINDER_SETTINGS);
    expect(parseReminderSettings('{broken')).toEqual(DEFAULT_REMINDER_SETTINGS);
    expect(parseReminderSettings('[1,2]')).toEqual(DEFAULT_REMINDER_SETTINGS);
    expect(parseReminderSettings('"text"')).toEqual(DEFAULT_REMINDER_SETTINGS);
  });

  it('keeps what is valid and replaces only the fields that are not', () => {
    const result = parseReminderSettings(
      JSON.stringify({
        enabled: false,
        repeatMinutes: 7,
        repeatCount: 5,
        stockTime: '25:99',
        stock: 'yes',
      }),
    );
    expect(result).toEqual({
      ...DEFAULT_REMINDER_SETTINGS,
      enabled: false,
      repeatMinutes: DEFAULT_REMINDER_SETTINGS.repeatMinutes,
      repeatCount: 5,
    });
  });

  it('accepts only the offered times for the stock reminder', () => {
    expect(parseReminderSettings(JSON.stringify({ stockTime: '12:00' })).stockTime).toBe('12:00');
    expect(parseReminderSettings(JSON.stringify({ stockTime: '12:30' })).stockTime).toBe('09:00');
  });

  it('has reminders on by default', () => {
    expect(DEFAULT_REMINDER_SETTINGS).toMatchObject({
      enabled: true,
      doses: true,
      appointments: true,
      stock: true,
    });
  });
});

describe('createReminderSettingsStore', () => {
  it('saves a change, remembers it and tells the listeners', () => {
    const storage = createFakeStorage();
    const store = createReminderSettingsStore(storage);
    const listener = vi.fn();
    store.subscribe(listener);

    store.update({ repeatMinutes: 30 });

    expect(store.get().repeatMinutes).toBe(30);
    expect(listener).toHaveBeenCalledOnce();
    expect(createReminderSettingsStore(storage).get().repeatMinutes).toBe(30);
    expect(storage.getItem(REMINDER_SETTINGS_KEY)).toContain('"repeatMinutes":30');
  });

  it('returns the same object until something changes (a requirement of useSyncExternalStore)', () => {
    const store = createReminderSettingsStore(createFakeStorage());
    expect(store.get()).toBe(store.get());
  });

  it('stops notifying after unsubscribe', () => {
    const store = createReminderSettingsStore(createFakeStorage());
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    unsubscribe();
    store.update({ enabled: false });
    expect(listener).not.toHaveBeenCalled();
  });

  it('keeps the change for the session when storage fails', () => {
    const storage = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('full');
      },
      removeItem: () => undefined,
    };
    const store = createReminderSettingsStore(storage);
    expect(store.get()).toEqual(DEFAULT_REMINDER_SETTINGS);
    store.update({ enabled: false });
    expect(store.get().enabled).toBe(false);
  });
});
