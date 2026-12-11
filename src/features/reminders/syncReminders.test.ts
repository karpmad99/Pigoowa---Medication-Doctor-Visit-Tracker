import { describe, expect, it } from 'vitest';
import { makeMedication, scheduleTime } from '@/test/fixtures';
import { createFakeScheduler } from '@/test/fakeReminders';
import { createTestServices } from '@/test/services';
import { DEFAULT_REMINDER_SETTINGS } from './settings';
import { syncReminders } from './syncReminders';
import type { PlannedReminder } from './types';

// The test clock says 12:00 on 15 October 2026 in Warsaw.
const evening = makeMedication({ scheduleTimes: [scheduleTime('t', '20:00')] });
const acknowledgedSlots = new Set<string>();

function setup(permission: 'granted' | 'denied' | 'prompt' = 'granted') {
  const services = createTestServices();
  const scheduler = createFakeScheduler();
  scheduler.permission = permission;
  return { services, scheduler };
}

const scheduled = (scheduler: ReturnType<typeof createFakeScheduler>): readonly PlannedReminder[] =>
  scheduler.replaceAll.mock.calls.at(-1)?.[0] ?? [];

describe('syncReminders', () => {
  it('hands the phone the plan made from the stored data', async () => {
    const { services, scheduler } = setup();
    await services.repositories.medications.create(evening);

    const outcome = await syncReminders({
      services,
      scheduler,
      settings: DEFAULT_REMINDER_SETTINGS,
      acknowledgedSlots,
    });

    expect(outcome.status).toBe('scheduled');
    const reminders = scheduled(scheduler);
    expect(reminders.length).toBeGreaterThan(0);
    expect(reminders[0]).toMatchObject({ key: 'dose:2026-10-15T20:00#0', kind: 'dose' });
    expect(outcome).toEqual({ status: 'scheduled', count: reminders.length });
  });

  it('clears the phone, and reads nothing, when reminders are switched off', async () => {
    const { services, scheduler } = setup();
    await services.repositories.medications.create(evening);

    const outcome = await syncReminders({
      services,
      scheduler,
      settings: { ...DEFAULT_REMINDER_SETTINGS, enabled: false },
      acknowledgedSlots,
    });

    expect(outcome).toEqual({ status: 'off' });
    expect(scheduler.replaceAll).toHaveBeenCalledWith([]);
    expect(scheduler.checkPermission).not.toHaveBeenCalled();
  });

  it('asks for the permission only when there is something to remind of', async () => {
    const empty = setup('prompt');
    await syncReminders({
      services: empty.services,
      scheduler: empty.scheduler,
      settings: DEFAULT_REMINDER_SETTINGS,
      acknowledgedSlots,
    });
    expect(empty.scheduler.requestPermission).not.toHaveBeenCalled();

    const withData = setup('prompt');
    await withData.services.repositories.medications.create(evening);
    const outcome = await syncReminders({
      services: withData.services,
      scheduler: withData.scheduler,
      settings: DEFAULT_REMINDER_SETTINGS,
      acknowledgedSlots,
    });
    expect(withData.scheduler.requestPermission).toHaveBeenCalledOnce();
    expect(outcome.status).toBe('scheduled');
  });

  it('schedules nothing and does not ask again when the permission was refused', async () => {
    const { services, scheduler } = setup('denied');
    await services.repositories.medications.create(evening);

    const outcome = await syncReminders({
      services,
      scheduler,
      settings: DEFAULT_REMINDER_SETTINGS,
      acknowledgedSlots,
    });

    expect(outcome).toEqual({ status: 'no-permission' });
    expect(scheduler.requestPermission).not.toHaveBeenCalled();
    expect(scheduler.replaceAll).not.toHaveBeenCalled();
  });

  it('leaves out the repeats of an acknowledged slot', async () => {
    const { services, scheduler } = setup();
    await services.repositories.medications.create(evening);

    await syncReminders({
      services,
      scheduler,
      settings: DEFAULT_REMINDER_SETTINGS,
      acknowledgedSlots: new Set(['dose:2026-10-15T20:00']),
    });

    const keys = scheduled(scheduler).map((reminder) => reminder.key);
    expect(keys).toContain('dose:2026-10-15T20:00#0');
    expect(keys).not.toContain('dose:2026-10-15T20:00#1');
  });

  it('passes a storage failure on to the caller', async () => {
    const { services, scheduler } = setup();
    services.storage.failReads();
    await expect(
      syncReminders({
        services,
        scheduler,
        settings: DEFAULT_REMINDER_SETTINGS,
        acknowledgedSlots,
      }),
    ).rejects.toThrow();
    expect(scheduler.replaceAll).not.toHaveBeenCalled();
  });
});
