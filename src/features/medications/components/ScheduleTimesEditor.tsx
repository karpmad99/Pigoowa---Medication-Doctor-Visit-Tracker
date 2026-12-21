import { useRef } from 'react';
import {
  Controller,
  useFieldArray,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Icon } from '@/components/ui/Icon';
import { Input } from '@/components/ui/Input';
import { TimeField } from '@/components/ui/TimeField';
import type { MedicationFormValues, ScheduleTimeFormValues } from '../logic/medicationForm';
import { t } from '@/i18n/translate';
import { unitName } from '../logic/unitForms';

type RowFieldName<K extends keyof ScheduleTimeFormValues> = `scheduleTimes.${number}.${K}`;

/**
 * The name of one field of one schedule row, e.g. "scheduleTimes.2.timeOfDay". React Hook Form
 * types such names as `scheduleTimes.${number}.field`, but a template string built from a
 * variable is only known to be `string`. The assertion below is safe because `String(index)`
 * of an array index is always the digits of a number; it is kept here, in one place.
 */
function rowField<K extends keyof ScheduleTimeFormValues>(index: number, key: K): RowFieldName<K> {
  return `scheduleTimes.${String(index)}.${key}` as RowFieldName<K>;
}

interface ScheduleTimesEditorProps {
  control: Control<MedicationFormValues>;
  register: UseFormRegister<MedicationFormValues>;
  errors: FieldErrors<MedicationFormValues>;
}

/**
 * The list of daily administration times, each with its own dose. It is a real group
 * (`fieldset` + `legend`) so that screen readers announce it, and every control is labelled
 * with its row number ("Godzina 2", "Dawka 2", "Usuń godzinę 2"). The time is a `TimeField`: it
 * can be typed (`0730`, `7:30`), picked from quick buttons or from the system clock, and the form
 * always receives `HH:mm`. The rules (valid time, positive dose, no repeated time) are not here:
 * they live in `validateMedicationForm`, which reuses Stage 2's rules.
 */
export function ScheduleTimesEditor({ control, register, errors }: ScheduleTimesEditorProps) {
  const { fields, append, remove } = useFieldArray({ control, name: 'scheduleTimes' });
  const doseUnit = useWatch({ control, name: 'doseUnit' }).trim();
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const scheduleError = errors.scheduleTimes?.root?.message ?? errors.scheduleTimes?.message;

  return (
    <fieldset className="space-y-4">
      <legend className="text-base font-semibold text-ink">{t('Godziny przyjmowania')}</legend>
      <p className="text-sm text-ink-muted">
        {doseUnit === ''
          ? t('Dla każdej godziny wpisz dawkę. Najpierw podaj jednostkę dawki.')
          : t('Dla każdej godziny wpisz dawkę w jednostce: {doseUnit}.', {
              doseUnit: unitName(doseUnit),
            })}{' '}
        {t(
          'Godzinę wpisz (na przykład 0730 albo 7:30), wybierz jedną z podpowiedzianych albo z zegara. Harmonogram ustawiasz samodzielnie. Nie zastępuje zaleceń lekarza.',
        )}
      </p>

      <ul className="space-y-3">
        {fields.map((field, index) => {
          const rowErrors = errors.scheduleTimes?.[index];
          const number = String(index + 1);
          return (
            <li
              key={field.id}
              className="grid grid-cols-2 items-start gap-3 rounded-card border border-line p-3"
            >
              <input type="hidden" {...register(rowField(index, 'scheduleTimeId'))} />
              <div className="col-span-2">
                <FormField
                  label={t('Godzina {number}', { number })}
                  error={rowErrors?.timeOfDay?.message}
                  required
                >
                  {(fieldProps) => (
                    <Controller
                      control={control}
                      name={rowField(index, 'timeOfDay')}
                      render={({ field: timeField }) => (
                        <TimeField
                          {...fieldProps}
                          name={timeField.name}
                          value={timeField.value}
                          onChange={timeField.onChange}
                          onBlur={timeField.onBlur}
                          inputRef={timeField.ref}
                          pickerLabel={t('Wybierz z zegara godzinę {number}', { number })}
                          quickPicksLabel={t('Popularne godziny dla pozycji {number}', { number })}
                        />
                      )}
                    />
                  )}
                </FormField>
              </div>
              <FormField
                label={t('Dawka {number}', { number })}
                hint={
                  doseUnit === ''
                    ? undefined
                    : t('Ile przyjmujesz: {doseUnit}?', { doseUnit: unitName(doseUnit) })
                }
                error={rowErrors?.doseAmount?.message}
                required
              >
                {(control) => (
                  <Input
                    {...control}
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    {...register(rowField(index, 'doseAmount'))}
                  />
                )}
              </FormField>
              <div className="col-span-2 sm:col-span-1 sm:self-end">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    remove(index);
                    // The row that had focus is gone: send focus somewhere predictable.
                    addButtonRef.current?.focus();
                  }}
                >
                  <Icon name="close" className="size-4" />
                  {t('Usuń godzinę')} {number}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>

      {scheduleError && (
        <p role="alert" className="text-sm font-medium text-danger-700">
          {scheduleError}
        </p>
      )}

      <Button
        ref={addButtonRef}
        variant="secondary"
        onClick={() => {
          // Focus the new row's time field. By default React Hook Form would focus the row's
          // first registered field, which here is the hidden id field and cannot take focus.
          append(
            { scheduleTimeId: '', timeOfDay: '', doseAmount: '' },
            { focusName: rowField(fields.length, 'timeOfDay') },
          );
        }}
      >
        {t('Dodaj godzinę')}
      </Button>
    </fieldset>
  );
}
