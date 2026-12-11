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
  /** The phone does not let the application show notifications (asked, or not yet asked and nothing to remind of). */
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
}): Promise<SyncOutcome> {
  const { services, scheduler, settings, acknowledgedSlots } = input;
  if (!settings.enabled) {
    await scheduler.replaceAll([]);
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
    now: clock.now(),
    timeZone,
  });

  let permission = await scheduler.checkPermission();
  // The system question is asked once there is something to remind of, not at first start for nothing.
  if (permission === 'prompt' && plan.length > 0) permission = await scheduler.requestPermission();
  if (permission !== 'granted') return { status: 'no-permission' };

  await scheduler.replaceAll(plan);
  return { status: 'scheduled', count: plan.length };
}
