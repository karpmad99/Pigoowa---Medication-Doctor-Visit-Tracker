import type { PlannedReminder, ReminderSound } from './types';

export type ReminderPermission = 'granted' | 'denied' | 'prompt';

/** The phone's alarm volume as steps: `level` of `max` (0 is silent). */
export interface AlarmVolume {
  level: number;
  max: number;
}

/** What the person did with a notification: tapped it, or used one of its buttons. */
export type ReminderAction = 'open' | 'taken' | 'snooze' | 'snooze30';

export interface OpenedReminder {
  route: string;
  slotKey: string | null;
  action: ReminderAction;
  /** Doses only: which dose it was (what the "Przyjęto" button records). */
  dose: PlannedReminder['dose'];
}

/**
 * What the application needs from the phone to raise reminders. The Android implementation is
 * `src/platform/capacitorScheduler.ts`; in a browser nothing can be raised while the page is closed, so
 * `isSupported()` is false there and every other method does nothing.
 */
export interface ReminderScheduler {
  isSupported(): boolean;
  checkPermission(): Promise<ReminderPermission>;
  /**
   * Asks the phone for notification access and returns the answer. It shows the system question; where the system
   * no longer asks (it was refused twice), it opens the phone's settings for the application instead, so the one
   * button always leads somewhere.
   */
  requestPermission(): Promise<ReminderPermission>;
  /**
   * Android 12+: whether the phone lets the application ring at the exact minute. Without it the alarm is
   * "approximately on time" (it can be a few minutes late). `true` where it does not apply.
   */
  canScheduleExact(): Promise<boolean>;
  openExactAlarmSettings(): Promise<void>;
  /** Makes the phone's pending notifications exactly `reminders`: schedules new ones, drops the ones no longer wanted. */
  replaceAll(reminders: readonly PlannedReminder[], sound: ReminderSound): Promise<void>;
  /** Drops what is still pending for one dose slot (the person has seen it). */
  cancelSlot(slotKey: string): Promise<void>;
  /** Shows a notification in a few seconds, so the person can check sound and permission. */
  sendTest(sound: ReminderSound): Promise<void>;
  /** The phone's alarm volume, or `null` where it cannot be read. */
  getAlarmVolume(): Promise<AlarmVolume | null>;
  /** Sets the phone's alarm volume (the loudness of `alarm` reminders). */
  setAlarmVolume(level: number): Promise<void>;
  /** Rings the alarm sound for a moment, at the current alarm volume. */
  previewAlarm(): Promise<void>;
  /** Called when a notification is tapped or one of its buttons is used. Returns the function that stops listening. */
  onOpened(handler: (opened: OpenedReminder) => void): () => void;
}

/** The scheduler of a browser: nothing can be raised, nothing is done. */
export const unsupportedScheduler: ReminderScheduler = {
  isSupported: () => false,
  checkPermission: () => Promise.resolve('denied'),
  requestPermission: () => Promise.resolve('denied'),
  canScheduleExact: () => Promise.resolve(true),
  openExactAlarmSettings: () => Promise.resolve(),
  replaceAll: () => Promise.resolve(),
  cancelSlot: () => Promise.resolve(),
  sendTest: () => Promise.resolve(),
  getAlarmVolume: () => Promise.resolve(null),
  setAlarmVolume: () => Promise.resolve(),
  previewAlarm: () => Promise.resolve(),
  onOpened: () => () => undefined,
};
