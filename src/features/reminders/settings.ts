import { z } from 'zod';
import { parseLocalTime } from '@/utils/date';
import {
  REPEAT_COUNT_OPTIONS,
  REMINDER_SOUNDS,
  REPEAT_MINUTES_OPTIONS,
  SNOOZE_MINUTES_OPTIONS,
  STOCK_HOUR_OPTIONS,
  type RepeatCount,
  type SnoozeMinutes,
  type RepeatMinutes,
  type ReminderSettings,
} from './types';

/** The little a settings store needs from where it keeps things (the browser's storage, or a fake in tests). */
export interface ReminderStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const REMINDER_SETTINGS_KEY = 'pigoowa.reminderSettings';

// eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- a constant that is validated below
const DEFAULT_STOCK_TIME = parseLocalTime('09:00')!;

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  enabled: true,
  doses: true,
  appointments: true,
  stock: true,
  repeatMinutes: 10,
  repeatCount: 18,
  snoozeMinutes: 10,
  sound: 'normal',
  appointmentEveningBefore: true,
  appointmentHourBefore: true,
  stockTime: DEFAULT_STOCK_TIME,
};

const flag = z.boolean();

/** One field of the stored object, or `undefined` when it is missing or of the wrong type. */
function field<T>(raw: Record<string, unknown>, name: string, schema: z.ZodType<T>): T | undefined {
  const parsed = schema.safeParse(raw[name]);
  return parsed.success ? parsed.data : undefined;
}

function oneOf<T extends number>(options: readonly T[], value: number, fallback: T): T {
  return options.find((option) => option === value) ?? fallback;
}

/**
 * Reads settings from stored text. Anything missing or unusable falls back to the default for that
 * field only, so a damaged or older value never switches reminders off by accident or crashes the app.
 */
export function parseReminderSettings(text: string | null): ReminderSettings {
  if (text === null) return DEFAULT_REMINDER_SETTINGS;
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return DEFAULT_REMINDER_SETTINGS;
  }
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw))
    return DEFAULT_REMINDER_SETTINGS;
  const object = raw as Record<string, unknown>;
  const defaults = DEFAULT_REMINDER_SETTINGS;
  const storedTime = field(object, 'stockTime', z.string());
  const stockTime = storedTime === undefined ? null : parseLocalTime(storedTime);
  return {
    enabled: field(object, 'enabled', flag) ?? defaults.enabled,
    doses: field(object, 'doses', flag) ?? defaults.doses,
    appointments: field(object, 'appointments', flag) ?? defaults.appointments,
    stock: field(object, 'stock', flag) ?? defaults.stock,
    repeatMinutes: oneOf<RepeatMinutes>(
      REPEAT_MINUTES_OPTIONS,
      field(object, 'repeatMinutes', z.number()) ?? defaults.repeatMinutes,
      defaults.repeatMinutes,
    ),
    repeatCount: oneOf<RepeatCount>(
      REPEAT_COUNT_OPTIONS,
      field(object, 'repeatCount', z.number()) ?? defaults.repeatCount,
      defaults.repeatCount,
    ),
    snoozeMinutes: oneOf<SnoozeMinutes>(
      SNOOZE_MINUTES_OPTIONS,
      field(object, 'snoozeMinutes', z.number()) ?? defaults.snoozeMinutes,
      defaults.snoozeMinutes,
    ),
    sound:
      REMINDER_SOUNDS.find((sound) => sound === field(object, 'sound', z.string())) ??
      defaults.sound,
    appointmentEveningBefore:
      field(object, 'appointmentEveningBefore', flag) ?? defaults.appointmentEveningBefore,
    appointmentHourBefore:
      field(object, 'appointmentHourBefore', flag) ?? defaults.appointmentHourBefore,
    stockTime:
      stockTime !== null && (STOCK_HOUR_OPTIONS as readonly string[]).includes(stockTime)
        ? stockTime
        : defaults.stockTime,
  };
}

export interface ReminderSettingsStore {
  get(): ReminderSettings;
  /** Saves the change and tells the listeners. A storage failure keeps the new value for this session only. */
  update(change: Partial<ReminderSettings>): void;
  subscribe(listener: () => void): () => void;
}

export function createReminderSettingsStore(storage: ReminderStorage): ReminderSettingsStore {
  const listeners = new Set<() => void>();
  let current: ReminderSettings | null = null;

  function read(): ReminderSettings {
    try {
      return parseReminderSettings(storage.getItem(REMINDER_SETTINGS_KEY));
    } catch {
      return DEFAULT_REMINDER_SETTINGS;
    }
  }

  return {
    get() {
      current ??= read();
      return current;
    },
    update(change) {
      current = { ...(current ?? read()), ...change };
      try {
        storage.setItem(REMINDER_SETTINGS_KEY, JSON.stringify(current));
      } catch {
        // Kept for this session; the next start uses what could be stored before.
      }
      for (const listener of listeners) listener();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
