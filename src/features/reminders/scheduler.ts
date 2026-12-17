import type { PlannedReminder } from './types';

export type ReminderPermission = 'granted' | 'denied' | 'prompt';

export interface OpenedReminder {
  route: string;
  slotKey: string | null;
}

/**
 * What the application needs from the phone to raise reminders. The Android implementation is
 * `src/platform/capacitorScheduler.ts`; in a browser nothing can be raised while the page is closed, so
 * `isSupported()` is false there and every other method does nothing.
 */
export interface ReminderScheduler {
  isSupported(): boolean;
  checkPermission(): Promise<ReminderPermission>;
  requestPermission(): Promise<ReminderPermission>;
  /**
   * Android 12+: whether the phone lets the application ring at the exact minute. Without it the alarm is
   * "approximately on time" (it can be a few minutes late). `true` where it does not apply.
   */
  canScheduleExact(): Promise<boolean>;
  openExactAlarmSettings(): Promise<void>;
  /** Opens the phone's notification settings of this app: the only way back once the system stopped asking. */
  openNotificationSettings(): Promise<void>;
  /** Makes the phone's pending notifications exactly `reminders`: schedules new ones, drops the ones no longer wanted. */
  replaceAll(reminders: readonly PlannedReminder[]): Promise<void>;
  /** Drops what is still pending for one dose slot (the person has seen it). */
  cancelSlot(slotKey: string): Promise<void>;
  /** Shows a notification in a few seconds, so the person can check sound and permission. */
  sendTest(): Promise<void>;
  /** Called when a notification is tapped. Returns the function that stops listening. */
  onOpened(handler: (opened: OpenedReminder) => void): () => void;
}

/** The scheduler of a browser: nothing can be raised, nothing is done. */
export const unsupportedScheduler: ReminderScheduler = {
  isSupported: () => false,
  checkPermission: () => Promise.resolve('denied'),
  requestPermission: () => Promise.resolve('denied'),
  canScheduleExact: () => Promise.resolve(true),
  openExactAlarmSettings: () => Promise.resolve(),
  openNotificationSettings: () => Promise.resolve(),
  replaceAll: () => Promise.resolve(),
  cancelSlot: () => Promise.resolve(),
  sendTest: () => Promise.resolve(),
  onOpened: () => () => undefined,
};
