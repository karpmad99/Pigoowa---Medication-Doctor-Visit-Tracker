import type { DoseStatus } from './types';
import { t } from '@/i18n/translate';
import { localized } from '@/i18n/localized';

const labels: Record<DoseStatus, string> = localized(() => ({
  taken: t('Przyjęta'),
  skipped: t('Pominięta'),
  unrecorded: t('Nie zapisano'),
}));

/** The Polish word for a status. "Nie zapisano" means only that nothing was recorded. */
export function doseStatusLabel(status: DoseStatus): string {
  return labels[status];
}
