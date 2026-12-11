import type { ReminderStorage } from './settings';

export const REMINDER_ACKS_KEY = 'pigoowa.reminderAcknowledged';
const MAX_KEPT = 100;

/**
 * The dose slots whose reminder the person has opened ("seen"). A dose reminder that nobody answers repeats; opening
 * one is an answer, so the rest of its repeats stay quiet even after the plan is renewed. Only slot keys are stored
 * (`dose:2026-10-15T08:00`), nothing about the medicines, and old ones are dropped.
 */
export interface AcknowledgedSlots {
  get(): ReadonlySet<string>;
  add(slotKey: string): void;
  subscribe(listener: () => void): () => void;
}

export function createAcknowledgedSlots(storage: ReminderStorage): AcknowledgedSlots {
  const listeners = new Set<() => void>();
  let current: Set<string> | null = null;

  function read(): Set<string> {
    try {
      const parsed: unknown = JSON.parse(storage.getItem(REMINDER_ACKS_KEY) ?? '[]');
      return new Set(
        Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [],
      );
    } catch {
      return new Set();
    }
  }

  return {
    get() {
      current ??= read();
      return current;
    },
    add(slotKey) {
      const next = new Set(current ?? read());
      next.add(slotKey);
      // Slot keys sort by date, so the oldest are the first ones.
      const kept = [...next].toSorted().slice(-MAX_KEPT);
      current = new Set(kept);
      try {
        storage.setItem(REMINDER_ACKS_KEY, JSON.stringify(kept));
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
