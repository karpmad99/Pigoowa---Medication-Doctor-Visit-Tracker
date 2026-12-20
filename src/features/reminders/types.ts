import type { Id, LocalDate, LocalTime, Timestamp } from '@/types/primitives';

export type ReminderKind = 'dose' | 'appointment' | 'stock';

/**
 * One notification the application wants the phone to show at `at`. It is computed from the data (see
 * `planReminders`), never stored: the next plan replaces whatever is scheduled.
 */
export interface PlannedReminder {
  /** Stable across plans for the same thing at the same moment, so a replan does not duplicate it. */
  key: string;
  kind: ReminderKind;
  at: Timestamp;
  title: string;
  body: string;
  /** Where the application opens when the notification is tapped. */
  route: string;
  /**
   * Doses only: the medication, date and time of the dose. All the repeats of one dose share it, so tapping
   * any of them (the person has seen it) can silence the rest.
   */
  slotKey: string | null;
  /** Doses only: which dose this is, so its buttons ("Przyjęto") can record it without opening a screen first. */
  dose: { medicationId: Id; date: LocalDate; time: LocalTime } | null;
}

/** How often an unanswered dose reminder repeats. 0 means it does not. */
export const REPEAT_MINUTES_OPTIONS = [0, 5, 10, 15, 30] as const;
export type RepeatMinutes = (typeof REPEAT_MINUTES_OPTIONS)[number];

/** 18 repeats every 10 minutes is three hours: "until somebody answers", within reason. */
export const REPEAT_COUNT_OPTIONS = [1, 2, 3, 5, 12, 18] as const;
export type RepeatCount = (typeof REPEAT_COUNT_OPTIONS)[number];

/**
 * How a reminder sounds. `alarm` rings on the phone's alarm volume (it is heard even when the ringer is silenced and
 * its loudness is chosen in the application); `normal` is an ordinary notification sound.
 */
export const REMINDER_SOUNDS = ['alarm', 'normal'] as const;
export type ReminderSound = (typeof REMINDER_SOUNDS)[number];

/** For how long the "Drzemka" button silences a dose reminder (minutes). */
export const SNOOZE_MINUTES_OPTIONS = [10, 15, 30, 60] as const;
export type SnoozeMinutes = (typeof SNOOZE_MINUTES_OPTIONS)[number];

/** Times of day offered for the daily stock reminder. */
export const STOCK_HOUR_OPTIONS = ['08:00', '09:00', '10:00', '12:00', '18:00'] as const;

/** Settings of this device (reminders are a property of the phone, not of an account). */
export interface ReminderSettings {
  /** Master switch. */
  enabled: boolean;
  doses: boolean;
  appointments: boolean;
  stock: boolean;
  repeatMinutes: RepeatMinutes;
  /** How many times an unanswered dose reminder is repeated (when `repeatMinutes` is not 0). */
  repeatCount: RepeatCount;
  /** How long "Drzemka" waits before the dose reminder comes back. */
  snoozeMinutes: SnoozeMinutes;
  /** The sound of every reminder. */
  sound: ReminderSound;
  /** A reminder at 18:00 on the evening before a visit. */
  appointmentEveningBefore: boolean;
  /** A reminder one hour before a visit. */
  appointmentHourBefore: boolean;
  /** When the daily low-stock reminder comes. */
  stockTime: LocalTime;
}
