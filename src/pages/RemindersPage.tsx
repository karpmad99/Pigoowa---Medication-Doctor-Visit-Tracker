import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { ModuleCard } from '@/components/ui/ModuleCard';
import { Select } from '@/components/ui/Select';
import { useReminderServices, useReminderSettings } from '@/features/reminders/context';
import type { AlarmVolume } from '@/features/reminders/scheduler';
import { useReminderAccess } from '@/features/reminders/useReminderAccess';
import {
  REPEAT_COUNT_OPTIONS,
  REPEAT_MINUTES_OPTIONS,
  STOCK_HOUR_OPTIONS,
  type RepeatCount,
  type ReminderSound,
  type RepeatMinutes,
} from '@/features/reminders/types';
import { usePageTitle } from '@/hooks/usePageTitle';
import { parseLocalTime } from '@/utils/date';

function Toggle({
  label,
  hint,
  checked,
  disabled = false,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 items-start gap-3">
      <input
        type="checkbox"
        className="mt-1 size-5 accent-brand-600"
        checked={checked}
        disabled={disabled}
        onChange={(event) => {
          onChange(event.target.checked);
        }}
      />
      <span>
        <span className="block font-semibold text-ink">{label}</span>
        {hint !== undefined && <span className="block text-sm text-ink-muted">{hint}</span>}
      </span>
    </label>
  );
}

function Radio({
  label,
  hint,
  checked,
  onSelect,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onSelect: () => void;
}) {
  return (
    <label className="flex min-h-11 items-start gap-3">
      <input
        type="radio"
        name="reminder-sound"
        className="mt-1 size-5 accent-brand-600"
        checked={checked}
        onChange={onSelect}
      />
      <span>
        <span className="block font-semibold text-ink">{label}</span>
        {hint !== undefined && <span className="block text-sm text-ink-muted">{hint}</span>}
      </span>
    </label>
  );
}

/**
 * Reminders of the Android app: what is switched on, how loud it is, and a test. In a browser nothing can be raised
 * while the page is closed, and the page says so instead of offering switches that would do nothing. Asking the
 * phone for permission is done at start (ReminderPermissionPrompt); here one button asks again if it is still missing.
 */
export function RemindersPage() {
  usePageTitle('Alarmy i przypomnienia');
  const { scheduler, settings: store } = useReminderServices();
  const settings = useReminderSettings();
  const supported = scheduler.isSupported();
  const { access, error: checkError, refresh } = useReminderAccess();
  const [volume, setVolume] = useState<AlarmVolume | null>(null);
  const [testSent, setTestSent] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    if (!supported) return;
    let active = true;
    void scheduler
      .getAlarmVolume()
      .then((current) => {
        if (active) setVolume(current);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [supported, scheduler]);

  const run = async (action: () => Promise<unknown>, failure: string) => {
    setProblem(null);
    try {
      await action();
    } catch (cause) {
      setProblem(`${failure} (${cause instanceof Error ? cause.message : String(cause)})`);
    }
    refresh();
  };

  if (!supported) {
    return (
      <>
        <PageHeader title="Alarmy i przypomnienia" />
        <ModuleCard title="Dostępne w aplikacji na Androida">
          <p>
            Przypomnienia o lekach, wizytach i kończących się zapasach działają w aplikacji Pigoowa
            na telefonie z Androidem. Przeglądarka nie może ich pokazać, gdy strona jest zamknięta.
          </p>
        </ModuleCard>
      </>
    );
  }

  const off = !settings.enabled;
  const notificationsOff = access !== null && access.permission !== 'granted';
  const exactOff = access !== null && access.permission === 'granted' && !access.exact;
  return (
    <>
      <PageHeader
        title="Alarmy i przypomnienia"
        description="Telefon sam pokaże powiadomienie o każdej dawce leku i o wizycie, także gdy aplikacja jest zamknięta."
      />
      <div className="space-y-6">
        {(notificationsOff || exactOff) && (
          <ModuleCard
            title={notificationsOff ? 'Powiadomienia są wyłączone' : 'Alarmy mogą się spóźniać'}
          >
            <div className="space-y-3">
              <p>
                {notificationsOff
                  ? 'Bez zgody telefonu przypomnienia się nie pojawią.'
                  : 'Telefon nie pozwolił jeszcze na alarmy co do minuty.'}
              </p>
              <Button
                onClick={() =>
                  void run(
                    () =>
                      notificationsOff
                        ? scheduler.requestPermission()
                        : scheduler.openExactAlarmSettings(),
                    'Nie udało się otworzyć ustawień telefonu.',
                  )
                }
              >
                {notificationsOff ? 'Włącz powiadomienia' : 'Włącz dokładne alarmy'}
              </Button>
            </div>
          </ModuleCard>
        )}

        <ModuleCard title="Przypomnienia">
          <div className="space-y-4">
            <Toggle
              label="Przypomnienia włączone"
              checked={settings.enabled}
              onChange={(enabled) => {
                store.update({ enabled });
              }}
            />
            {(problem ?? checkError) !== null && (
              <p role="alert" className="font-medium text-danger-700">
                {problem ?? `Telefon odpowiedział błędem: ${checkError ?? ''}`}
              </p>
            )}
          </div>
        </ModuleCard>

        <ModuleCard title="Dźwięk">
          <div className="space-y-4">
            <fieldset className="space-y-2" disabled={off}>
              <legend className="font-semibold text-ink">Jak ma dzwonić przypomnienie</legend>
              {(
                [
                  ['alarm', 'Alarm', 'Głośny, słychać go nawet przy wyciszonym telefonie.'],
                  ['normal', 'Zwykłe powiadomienie', 'Dźwięk powiadomień z ustawień telefonu.'],
                ] satisfies [ReminderSound, string, string][]
              ).map(([value, label, hint]) => (
                <Radio
                  key={value}
                  label={label}
                  hint={hint}
                  checked={settings.sound === value}
                  onSelect={() => {
                    store.update({ sound: value });
                  }}
                />
              ))}
            </fieldset>
            {settings.sound === 'alarm' && volume !== null && (
              <div className="space-y-2">
                <label htmlFor="alarm-volume" className="block font-semibold text-ink">
                  Głośność alarmu: {String(Math.round((volume.level / volume.max) * 100))}%
                </label>
                <input
                  id="alarm-volume"
                  type="range"
                  min={1}
                  max={volume.max}
                  step={1}
                  value={Math.max(1, volume.level)}
                  disabled={off}
                  className="h-11 w-full accent-brand-600"
                  onChange={(event) => {
                    const level = Number(event.target.value);
                    setVolume({ level, max: volume.max });
                    void scheduler.setAlarmVolume(level).catch(() => undefined);
                  }}
                />
                <Button
                  variant="secondary"
                  disabled={off}
                  onClick={() =>
                    void run(() => scheduler.previewAlarm(), 'Nie udało się odtworzyć dźwięku.')
                  }
                >
                  Posłuchaj
                </Button>
              </div>
            )}
            <div>
              <Button
                variant="secondary"
                disabled={off}
                onClick={() =>
                  void run(async () => {
                    if (access?.permission !== 'granted') {
                      const permission = await scheduler.requestPermission();
                      if (permission !== 'granted') return;
                    }
                    await scheduler.sendTest(settings.sound);
                    setTestSent(true);
                  }, 'Nie udało się zaplanować próbnego powiadomienia.')
                }
              >
                Wyślij próbne powiadomienie
              </Button>
              {testSent && (
                <p role="status" className="mt-2 text-sm text-ink-muted">
                  Za kilka sekund pojawi się powiadomienie.
                </p>
              )}
            </div>
          </div>
        </ModuleCard>

        <ModuleCard title="Leki">
          <div className="space-y-4">
            <Toggle
              label="Przypominaj o dawkach"
              hint="Osobne powiadomienie dla każdego leku."
              checked={settings.doses}
              disabled={off}
              onChange={(doses) => {
                store.update({ doses });
              }}
            />
            <FormField label="Powtarzaj, dopóki nie otworzysz powiadomienia">
              {(control) => (
                <Select
                  {...control}
                  disabled={off || !settings.doses}
                  value={settings.repeatMinutes}
                  onChange={(event) => {
                    store.update({ repeatMinutes: Number(event.target.value) as RepeatMinutes });
                  }}
                >
                  {REPEAT_MINUTES_OPTIONS.map((minutes) => (
                    <option key={minutes} value={minutes}>
                      {minutes === 0 ? 'Nie powtarzaj' : `Co ${String(minutes)} min`}
                    </option>
                  ))}
                </Select>
              )}
            </FormField>
            <FormField label="Ile razy powtórzyć">
              {(control) => (
                <Select
                  {...control}
                  disabled={off || !settings.doses || settings.repeatMinutes === 0}
                  value={settings.repeatCount}
                  onChange={(event) => {
                    store.update({ repeatCount: Number(event.target.value) as RepeatCount });
                  }}
                >
                  {REPEAT_COUNT_OPTIONS.map((count) => (
                    <option key={count} value={count}>
                      {String(count)}
                    </option>
                  ))}
                </Select>
              )}
            </FormField>
          </div>
        </ModuleCard>

        <ModuleCard title="Wizyty u lekarza">
          <div className="space-y-4">
            <Toggle
              label="Przypominaj o wizytach"
              checked={settings.appointments}
              disabled={off}
              onChange={(appointments) => {
                store.update({ appointments });
              }}
            />
            <Toggle
              label="Wieczorem dzień przed (godz. 18:00)"
              checked={settings.appointmentEveningBefore}
              disabled={off || !settings.appointments}
              onChange={(appointmentEveningBefore) => {
                store.update({ appointmentEveningBefore });
              }}
            />
            <Toggle
              label="Godzinę przed wizytą"
              checked={settings.appointmentHourBefore}
              disabled={off || !settings.appointments}
              onChange={(appointmentHourBefore) => {
                store.update({ appointmentHourBefore });
              }}
            />
          </div>
        </ModuleCard>

        <ModuleCard title="Zapas leków">
          <div className="space-y-4">
            <Toggle
              label="Ostrzegaj, gdy lek się kończy"
              hint="Codziennie jedno powiadomienie, dopóki zapas jest niski. Zapas to szacunek z Twoich zapisów."
              checked={settings.stock}
              disabled={off}
              onChange={(stock) => {
                store.update({ stock });
              }}
            />
            <FormField label="Godzina powiadomienia o zapasach">
              {(control) => (
                <Select
                  {...control}
                  disabled={off || !settings.stock}
                  value={settings.stockTime}
                  onChange={(event) => {
                    const time = parseLocalTime(event.target.value);
                    if (time !== null) store.update({ stockTime: time });
                  }}
                >
                  {STOCK_HOUR_OPTIONS.map((hour) => (
                    <option key={hour} value={hour}>
                      {hour}
                    </option>
                  ))}
                </Select>
              )}
            </FormField>
          </div>
        </ModuleCard>
      </div>
    </>
  );
}
