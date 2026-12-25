import type { Timestamp } from '@/types/primitives';
import { asTimestamp, compareTimestamps } from '@/utils/date';
import type { ReminderStorage } from './settings';

export const REMINDER_SNOOZES_KEY = 'pigoowa.reminderSnoozed';
const MAX_KEPT = 100;

/**
 * The dose reminders put off with "Drzemka": for each dose slot (`dose:2026-10-15T08:00:<medication>`), the moment
 * its reminders start again. Only slot keys and moments are stored, never anything about the medicines, and the oldest
 * are dropped.
 */
export interface SnoozedSlots {
  get(): ReadonlyMap<string, Timestamp>;
  set(slotKey: string, until: Timestamp): void;
  subscribe(listener: () => void): () => void;
}

export function createSnoozedSlots(storage: ReminderStorage): SnoozedSlots {
  const listeners = new Set<() => void>();
  let current: Map<string, Timestamp> | null = null;

  function read(): Map<string, Timestamp> {
    const result = new Map<string, Timestamp>();
    try {
      const parsed: unknown = JSON.parse(storage.getItem(REMINDER_SNOOZES_KEY) ?? '{}');
      if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
        for (const [key, value] of Object.entries(parsed)) {
          if (typeof value === 'string' && !Number.isNaN(Date.parse(value))) {
            result.set(key, asTimestamp(value));
          }
        }
      }
    } catch {
      // Nothing is snoozed.
    }
    return result;
  }

  return {
    get() {
      current ??= read();
      return current;
    },
    set(slotKey, until) {
      const next = new Map(current ?? read());
      next.set(slotKey, until);
      const kept = [...next.entries()]
        .toSorted(([, a], [, b]) => compareTimestamps(a, b))
        .slice(-MAX_KEPT);
      current = new Map(kept);
      try {
        storage.setItem(REMINDER_SNOOZES_KEY, JSON.stringify(Object.fromEntries(kept)));
      } catch {
        // Kept for this session only.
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
