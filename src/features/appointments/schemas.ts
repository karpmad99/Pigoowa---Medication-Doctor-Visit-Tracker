import { z } from 'zod';
import type { AppointmentFormValues } from './logic/appointmentForm';
import {
  APPOINTMENT_LIMITS,
  validateAppointmentDraft,
  type AppointmentField,
  type AppointmentIssue,
} from './logic/validation';
import { t } from '@/i18n/translate';

/** The Polish message for a problem found in the appointment form. */
export function appointmentIssueMessage(issue: AppointmentIssue): string {
  switch (issue.code) {
    case 'doctor-or-specialty-required':
      return t('Wpisz lekarza lub specjalizację (wystarczy jedno z nich).');
    case 'invalid-date':
      return t('Wybierz poprawną datę wizyty.');
    case 'invalid-time':
      return t('Wpisz godzinę wizyty w formacie GG:MM, na przykład 10:30.');
    case 'nonexistent-time':
      return t('Tej godziny nie ma w wybranym dniu z powodu zmiany czasu. Wybierz inną godzinę.');
    case 'too-long':
      switch (issue.field) {
        case 'doctorName':
          return t('Nazwa lekarza może mieć najwyżej {doctorName} znaków.', {
            doctorName: APPOINTMENT_LIMITS.doctorName,
          });
        case 'specialty':
          return t('Specjalizacja może mieć najwyżej {specialty} znaków.', {
            specialty: APPOINTMENT_LIMITS.specialty,
          });
        case 'location':
          return t('Miejsce może mieć najwyżej {location} znaków.', {
            location: APPOINTMENT_LIMITS.location,
          });
        default:
          return t('Notatki mogą mieć najwyżej {notes} znaków.', {
            notes: APPOINTMENT_LIMITS.notes,
          });
      }
  }
}

/**
 * Which form fields show a problem. "Doctor or specialty" is about two fields at once, so both
 * are marked and both say what is needed.
 */
function fieldsOf(field: AppointmentField): (keyof AppointmentFormValues)[] {
  return field === 'doctorOrSpecialty' ? ['doctorName', 'specialty'] : [field];
}

/**
 * Zod's view of the appointment form. It only checks the SHAPE (everything is text, as typed)
 * and hands the values to `validateAppointmentDraft` (Stage 2), which holds the actual rules;
 * this adds the Polish message and the field to each problem. The rules live in one place. The
 * schema depends on the time zone because "10:00" only means an instant in a zone (and a time
 * that does not exist on a clock-change day is refused).
 */
export function createAppointmentFormSchema(
  timeZone: string,
): z.ZodType<AppointmentFormValues, AppointmentFormValues> {
  return z
    .object({
      doctorName: z.string(),
      specialty: z.string(),
      date: z.string(),
      time: z.string(),
      location: z.string(),
      notes: z.string(),
    })
    .superRefine((values, context) => {
      const validation = validateAppointmentDraft(values, timeZone);
      if (validation.ok) return;
      for (const issue of validation.issues) {
        for (const field of fieldsOf(issue.field)) {
          context.addIssue({
            code: 'custom',
            path: [field],
            message: appointmentIssueMessage(issue),
          });
        }
      }
    });
}
