import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ErrorState } from '@/components/ui/ErrorState';
import { FormField } from '@/components/ui/FormField';
import { Icon } from '@/components/ui/Icon';
import { Input } from '@/components/ui/Input';
import { APPOINTMENT_QUICK_TIMES } from '@/components/ui/quickTimes';
import { Textarea } from '@/components/ui/Textarea';
import { TimeField } from '@/components/ui/TimeField';
import type { RepositoryError } from '@/services/errors';
import { isAmbiguousLocalTime, type AppointmentFormValues } from '../logic/appointmentForm';
import { createAppointmentFormSchema } from '../schemas';
import { t } from '@/i18n/translate';

interface AppointmentFormProps {
  /** The values to start from: an empty form, or an existing appointment. */
  initialValues: AppointmentFormValues;
  submitLabel: string;
  isSaving: boolean;
  /** Why the last save failed, if it did. The typed values stay in the form either way. */
  saveError: RepositoryError | null;
  /** IANA zone in which the typed date and time are meant. */
  timeZone: string;
  /** Called only with values that passed validation. */
  onSubmit: (values: AppointmentFormValues) => void;
}

/**
 * The add/edit form for an appointment. React Hook Form keeps the typed values; the Zod schema
 * (Polish messages over the Stage 2 rules) validates them. Nothing is cleared by a failed
 * validation or a failed save, errors are tied to their fields for screen readers, and the first
 * invalid field gets focus. `noValidate` stops the browser's own pop-ups from replacing them.
 */
export function AppointmentForm({
  initialValues,
  submitLabel,
  isSaving,
  saveError,
  timeZone,
  onSubmit,
}: AppointmentFormProps) {
  const schema = useMemo(() => createAppointmentFormSchema(timeZone), [timeZone]);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<AppointmentFormValues>({
    resolver: zodResolver(schema),
    defaultValues: initialValues,
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });
  const date = useWatch({ control, name: 'date' });
  const time = useWatch({ control, name: 'time' });
  const ambiguous = isAmbiguousLocalTime(date, time, timeZone);

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void handleSubmit(onSubmit)(event);
      }}
      className="space-y-8"
    >
      <p className="text-sm text-ink-muted">
        {t('Pola oznaczone')} <span aria-hidden="true">*</span>
        <span className="sr-only">{t('gwiazdką')}</span>{' '}
        {t(
          'są wymagane. Wymagane jest też wpisanie lekarza lub specjalizacji (wystarczy jedno z nich).',
        )}
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label={t('Lekarz')} error={errors.doctorName?.message}>
          {(field) => (
            <Input
              {...field}
              autoComplete="off"
              placeholder={t('na przykład dr Nowak')}
              {...register('doctorName')}
            />
          )}
        </FormField>
        <FormField label={t('Specjalizacja')} error={errors.specialty?.message}>
          {(field) => (
            <Input
              {...field}
              autoComplete="off"
              placeholder={t('na przykład kardiolog')}
              {...register('specialty')}
            />
          )}
        </FormField>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label={t('Data wizyty')} error={errors.date?.message} required>
          {(field) => <Input {...field} type="date" {...register('date')} />}
        </FormField>
        <FormField
          label={t('Godzina wizyty')}
          hint={t(
            'Wpisz na przykład 1030 albo 10:30, wybierz jedną z podpowiedzianych albo z zegara.',
          )}
          error={errors.time?.message}
          required
        >
          {(field) => (
            <Controller
              control={control}
              name="time"
              render={({ field: timeField }) => (
                <TimeField
                  {...field}
                  name={timeField.name}
                  value={timeField.value}
                  onChange={timeField.onChange}
                  onBlur={timeField.onBlur}
                  inputRef={timeField.ref}
                  pickerLabel={t('Wybierz z zegara godzinę wizyty')}
                  quickPicksLabel={t('Popularne godziny wizyty')}
                  quickTimes={APPOINTMENT_QUICK_TIMES}
                />
              )}
            />
          )}
        </FormField>
      </div>
      {ambiguous && (
        <p className="flex gap-2 text-sm font-medium text-warning-800">
          <Icon name="alert" className="mt-0.5 size-4" />
          <span>
            {t(
              'Tej nocy zegary cofają się, więc ta godzina występuje dwa razy. Zapiszemy ją jako wcześniejszą z nich.',
            )}
          </span>
        </p>
      )}

      <div className="space-y-5">
        <FormField label={t('Miejsce')} hint={t('Opcjonalnie.')} error={errors.location?.message}>
          {(field) => <Input {...field} autoComplete="off" {...register('location')} />}
        </FormField>
        <FormField
          label={t('Notatki')}
          hint={t('Opcjonalnie. Nie wpisuj więcej danych, niż potrzebujesz.')}
          error={errors.notes?.message}
        >
          {(field) => <Textarea {...field} {...register('notes')} />}
        </FormField>
      </div>

      {saveError && <ErrorState title={t('Nie zapisano wizyty')} message={saveError.message} />}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <ButtonLink to="/appointments" variant="secondary">
          {t('Anuluj')}
        </ButtonLink>
        <Button type="submit" isLoading={isSaving}>
          {isSaving ? t('Zapisywanie…') : submitLabel}
        </Button>
      </div>
    </form>
  );
}
