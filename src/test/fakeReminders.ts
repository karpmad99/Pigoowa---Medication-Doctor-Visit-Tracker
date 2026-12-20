import { vi, type Mock } from 'vitest';
import { createAcknowledgedSlots } from '@/features/reminders/acknowledgements';
import type { ReminderServices } from '@/features/reminders/context';
import type {
  OpenedReminder,
  ReminderPermission,
  ReminderScheduler,
} from '@/features/reminders/scheduler';
import { createReminderSettingsStore } from '@/features/reminders/settings';
import { createSnoozedSlots } from '@/features/reminders/snoozes';
import { createFakeStorage } from './fakeStorage';

type Spy<K extends keyof ReminderScheduler> = Mock<ReminderScheduler[K]>;

export interface FakeScheduler extends ReminderScheduler {
  // Declared as properties holding spies, so a test can look at the calls.
  checkPermission: Spy<'checkPermission'>;
  requestPermission: Spy<'requestPermission'>;
  canScheduleExact: Spy<'canScheduleExact'>;
  openExactAlarmSettings: Spy<'openExactAlarmSettings'>;
  replaceAll: Spy<'replaceAll'>;
  cancelSlot: Spy<'cancelSlot'>;
  sendTest: Spy<'sendTest'>;
  getAlarmVolume: Spy<'getAlarmVolume'>;
  setAlarmVolume: Spy<'setAlarmVolume'>;
  previewAlarm: Spy<'previewAlarm'>;
  /** What a tap on a notification would do: calls the registered handlers. */
  open(opened: OpenedReminder): void;
  permission: ReminderPermission;
  exact: boolean;
}

/** A phone that records what it was asked and answers as the test says. */
export function createFakeScheduler(overrides: { supported?: boolean } = {}): FakeScheduler {
  const handlers = new Set<(opened: OpenedReminder) => void>();
  const scheduler: FakeScheduler = {
    permission: 'granted',
    exact: true,
    isSupported: () => overrides.supported ?? true,
    checkPermission: vi.fn(() => Promise.resolve(scheduler.permission)),
    requestPermission: vi.fn(() => {
      // Asked once: the person says yes.
      scheduler.permission = 'granted';
      return Promise.resolve(scheduler.permission);
    }),
    canScheduleExact: vi.fn(() => Promise.resolve(scheduler.exact)),
    openExactAlarmSettings: vi.fn(() => Promise.resolve()),
    replaceAll: vi.fn(() => Promise.resolve()),
    cancelSlot: vi.fn(() => Promise.resolve()),
    sendTest: vi.fn(() => Promise.resolve()),
    getAlarmVolume: vi.fn(() => Promise.resolve({ level: 4, max: 7 })),
    setAlarmVolume: vi.fn(() => Promise.resolve()),
    previewAlarm: vi.fn(() => Promise.resolve()),
    onOpened: (handler) => {
      handlers.add(handler);
      return () => {
        handlers.delete(handler);
      };
    },
    open: (opened) => {
      for (const handler of handlers) handler(opened);
    },
  };
  return scheduler;
}

export function createFakeReminderServices(
  scheduler: ReminderScheduler = createFakeScheduler(),
): ReminderServices {
  const storage = createFakeStorage();
  return {
    scheduler,
    settings: createReminderSettingsStore(storage),
    acknowledged: createAcknowledgedSlots(storage),
    snoozed: createSnoozedSlots(storage),
  };
}
