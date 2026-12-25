import type { Medication } from '@/features/medications/types';
import { formatLocalDay } from '@/utils/format';
import type { OutsideScheduleReason } from './logic/history';
import { t } from '@/i18n/translate';

/** Why a record is outside the current schedule, in plain Polish. Only states what is certain. */
export function outsideScheduleExplanation(
  reason: OutsideScheduleReason,
  medication: Medication | undefined,
): string {
  switch (reason) {
    case 'medication-removed':
      return t('Ten lek został usunięty, a jego zapis pozostał.');
    case 'before-start':
      return t('Zapis dotyczy dnia sprzed daty rozpoczęcia leku.');
    case 'after-end':
      return t('Zapis dotyczy dnia po zakończeniu leku.');
    case 'before-schedule-change':
      return medication === undefined
        ? t('Zapis pochodzi sprzed zmiany harmonogramu.')
        : t('Zapis pochodzi sprzed zmiany harmonogramu. Obecny obowiązuje od {formatLocalDay}.', {
            formatLocalDay: formatLocalDay(medication.scheduleEffectiveFrom),
          });
    case 'time-not-in-schedule':
      return t('Obecny harmonogram nie ma dawki o tej godzinie.');
  }
}
