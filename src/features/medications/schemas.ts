import { z } from 'zod';
import { MEDICATION_LIMITS } from './logic/limits';
import {
  validateMedicationForm,
  type MedicationFormIssueCode,
  type MedicationFormValues,
} from './logic/medicationForm';
import { t } from '@/i18n/translate';
import { localized } from '@/i18n/localized';

/** The Polish message for each kind of problem found in the medication form. */
export const medicationFormMessages: Record<MedicationFormIssueCode, string> = localized(() => ({
  'name-required': t('Wpisz nazwę leku.'),
  'name-too-long': t('Nazwa może mieć najwyżej {name} znaków.', { name: MEDICATION_LIMITS.name }),
  'unit-required': t('Wybierz lub wpisz jednostkę dawki, na przykład tabletka lub ml.'),
  'unit-too-long': t('Jednostka może mieć najwyżej {doseUnit} znaków.', {
    doseUnit: MEDICATION_LIMITS.doseUnit,
  }),
  'dosage-form-invalid': t('Wybierz postać leku z listy albo zostaw „Nie wybrano”.'),
  'strength-value-invalid': t(
    'Wpisz moc jako liczbę większą od zera (do 3 miejsc po przecinku) albo zostaw pole puste.',
  ),
  'strength-value-required': t('Wpisz liczbę mocy albo usuń jej jednostkę.'),
  'strength-unit-required': t('Wybierz jednostkę mocy, na przykład mg.'),
  'strength-unit-invalid': t('Wybierz jednostkę mocy z listy.'),
  'stock-unit-too-long': t('Jednostka zapasu może mieć najwyżej {doseUnit} znaków.', {
    doseUnit: MEDICATION_LIMITS.doseUnit,
  }),
  'threshold-invalid': t(
    'Wpisz próg jako liczbę równą lub większą od zera (do 3 miejsc po przecinku) albo zostaw pole puste.',
  ),
  'threshold-needs-stock': t('Próg dotyczy zapasu. Wpisz najpierw aktualny zapas albo usuń próg.'),
  'notes-too-long': t('Notatki mogą mieć najwyżej {notes} znaków.', {
    notes: MEDICATION_LIMITS.notes,
  }),
  'start-invalid': t('Wybierz poprawną datę rozpoczęcia.'),
  'end-invalid': t('Wybierz poprawną datę zakończenia albo zostaw pole puste.'),
  'end-before-start': t('Data zakończenia nie może być wcześniejsza niż data rozpoczęcia.'),
  'schedule-empty': t('Dodaj co najmniej jedną godzinę przyjmowania.'),
  'time-invalid': t('Wpisz godzinę w formacie GG:MM, na przykład 07:30.'),
  'time-duplicate': t('Ta godzina jest już na liście. Każda godzina może wystąpić tylko raz.'),
  'amount-invalid': t(
    'Wpisz dawkę większą od zera, na przykład 1 lub 0,5 (do 3 miejsc po przecinku).',
  ),
  'stock-invalid': t(
    'Wpisz zapas jako liczbę równą lub większą od zera (do 3 miejsc po przecinku) albo zostaw pole puste.',
  ),
}));

/** "scheduleTimes.1.timeOfDay" -> ["scheduleTimes", 1, "timeOfDay"], the form Zod paths use. */
function toZodPath(path: string): (string | number)[] {
  return path.split('.').map((part) => (/^\d+$/.test(part) ? Number(part) : part));
}

/**
 * Zod's view of the medication form. It only checks the SHAPE (everything is text, as typed) and
 * then hands the values to `validateMedicationForm`, which holds the actual rules and reuses
 * the Stage 2 ones, attaching the Polish message to each problem. The rules live in one place;
 * this schema is the thin adapter React Hook Form needs.
 */
export const medicationFormSchema: z.ZodType<MedicationFormValues, MedicationFormValues> = z
  .object({
    name: z.string(),
    dosageForm: z.string(),
    doseUnit: z.string(),
    strengthValue: z.string(),
    strengthUnit: z.string(),
    notes: z.string(),
    startDate: z.string(),
    endDate: z.string(),
    scheduleTimes: z.array(
      z.object({ scheduleTimeId: z.string(), timeOfDay: z.string(), doseAmount: z.string() }),
    ),
    stockQuantity: z.string(),
    stockUnit: z.string(),
    lowStockThreshold: z.string(),
    lowStockThresholdUnit: z.string(),
  })
  .superRefine((values, context) => {
    for (const issue of validateMedicationForm(values)) {
      context.addIssue({
        code: 'custom',
        path: toZodPath(issue.path),
        message: medicationFormMessages[issue.code],
      });
    }
  });
