import type { Timestamp } from '@/types/primitives';
import type { AppServices } from '@/services/repositories';
import { EARLIEST_LOCAL_DATE, LATEST_LOCAL_DATE } from '@/utils/date';
import { planReminders } from './logic/planReminders';
import type { ReminderScheduler } from './scheduler';
import type { ReminderSettings } from './types';

export type SyncOutcome =
  /** The phone now holds exactly this plan. */
  | { status: 'scheduled'; count: number }
  /** Reminders are switched off: nothing is pending. */
  | { status: 'off' }
  /** The phone does not (yet) let the application show notifications. */
  | { status: 'no-permission' };

/**
 * Reads the data, works out the reminders and hands them to the phone, replacing the previous ones. Called whenever
 * the application opens or its data changes. A failure is thrown to the caller: reminders are an extra, and the
 * caller decides it must never break the screen.
 */
export async function syncReminders(input: {
  services: AppServices;
  scheduler: ReminderScheduler;
  settings: ReminderSettings;
  acknowledgedSlots: ReadonlySet<string>;
  snoozedSlots?: ReadonlyMap<string, Timestamp>;
}): Promise<SyncOutcome> {
  const { services, scheduler, settings, acknowledgedSlots, snoozedSlots } = input;
  if (!settings.enabled) {
    await scheduler.replaceAll([], settings.sound);
    return { status: 'off' };
  }

  const { repositories, clock, timeZone } = services;
  const [medications, doseLogs, appointments, stockEvents] = await Promise.all([
    repositories.medications.list(),
    repositories.doseLogs.listByDateRange(EARLIEST_LOCAL_DATE, LATEST_LOCAL_DATE),
    repositories.appointments.list(),
    repositories.stockEvents.list(),
  ]);
  const plan = planReminders({
    medications,
    doseLogs,
    appointments,
    stockEvents,
    settings,
    acknowledgedSlots,
    snoozedSlots,
    now: clock.now(),
    timeZone,
  });

  // The permission is asked for at start (ReminderPermissionPrompt); here it is only looked at.
  if ((await scheduler.checkPermission()) !== 'granted') return { status: 'no-permission' };

  await scheduler.replaceAll(plan, settings.sound);
  return { status: 'scheduled', count: plan.length };
}
