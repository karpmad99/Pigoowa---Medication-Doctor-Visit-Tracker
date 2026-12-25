import { applyDoseAction } from '@/features/doses/applyDoseAction';
import { generateScheduledDoses } from '@/features/doses/logic/scheduledDoses';
import type { AppServices } from '@/services/repositories';
import type { PlannedReminder } from './types';

/**
 * The "Przyjęto" button of a dose notification: records that dose as taken, by the same rules as the dose list
 * (`applyDoseAction`). It reads the stored data first, so a dose that was recorded meanwhile, or a medicine that was
 * removed, is left alone: nothing is overwritten and nothing is created for something that is not planned.
 */
export async function recordDoseTaken(
  services: AppServices,
  dose: NonNullable<PlannedReminder['dose']>,
): Promise<void> {
  const { repositories, clock, timeZone, createId } = services;
  const [medications, doseLogs] = await Promise.all([
    repositories.medications.list(),
    repositories.doseLogs.listByDateRange(dose.date, dose.date),
  ]);
  const planned = generateScheduledDoses({ medications, doseLogs, date: dose.date }).doses.find(
    (candidate) => candidate.medicationId === dose.medicationId && candidate.time === dose.time,
  );
  if (planned?.status !== 'unrecorded') return;
  await applyDoseAction({
    repositories,
    dose: planned,
    target: 'taken',
    now: clock.now(),
    timeZone,
    createId,
  });
}
