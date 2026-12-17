import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { ModuleCard } from '@/components/ui/ModuleCard';
import { Select } from '@/components/ui/Select';
import { useReminderServices, useReminderSettings } from '@/features/reminders/context';
import type { ReminderPermission } from '@/features/reminders/scheduler';
import {
  REPEAT_COUNT_OPTIONS,
  REPEAT_MINUTES_OPTIONS,
  STOCK_HOUR_OPTIONS,
  type RepeatCount,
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

/**
 * Reminders of the Android app: what is switched on, whether the phone lets the application show them, and a test.
 * In a browser nothing can be raised while the page is closed, and the page says so instead of offering switches
 * that would do nothing.
 */
export function RemindersPage() {
  usePageTitle('Alarmy i przypomnienia');
  const { scheduler, settings: store } = useReminderServices();
  const settings = useReminderSettings();
  const supported = scheduler.isSupported();
  const [permission, setPermission] = useState<ReminderPermission | null>(null);
  const [exactAllowed, setExactAllowed] = useState<boolean | null>(null);
  const [testSent, setTestSent] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  // Raised after something that may have changed the phone's answer, so it is asked again.
  const [checkVersion, setCheckVersion] = useState(0);

  useEffect(() => {
    if (!supported) return;
    let active = true;
    const load = () => {
      void Promise.all([scheduler.checkPermission(), scheduler.canScheduleExact()])
        .then(([granted, exact]) => {
          if (!active) return;
          setPermission(granted);
          setExactAllowed(exact);
        })
        .catch(() => {
          if (active) setProblem('Nie udało się sprawdzić uprawnień telefonu.');
        });
    };
    load();
    // Back from the phone's settings: the answer may have changed.
    const onVisible = () => {
      if (document.visibilityState === 'visible') load();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [supported, scheduler, checkVersion]);

  const run = async (action: () => Promise<unknown>, failure: string) => {
    setProblem(null);
    try {
      await action();
    } catch {
      setProblem(failure);
    }
    setCheckVersion((version) => version + 1);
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
  return (
    <>
      <PageHeader
        title="Alarmy i przypomnienia"
        description="Telefon sam pokaże powiadomienie o czasie dawki, wizycie i kończącym się leku, także gdy aplikacja jest zamknięta."
      />
      <div className="space-y-6">
        <ModuleCard title="Stan">
          <div className="space-y-4">
            <Toggle
              label="Przypomnienia włączone"
              checked={settings.enabled}
              onChange={(enabled) => {
                store.update({ enabled });
              }}
            />
            {permission === 'granted' ? (
              <p>Telefon pozwala aplikacji pokazywać powiadomienia.</p>
            ) : (
              <div role="alert" className="space-y-2 rounded-control border border-warning-600 p-3">
                <p className="font-semibold">
                  {permission === 'denied'
                    ? 'Powiadomienia są wyłączone dla tej aplikacji.'
                    : 'Aplikacja nie ma jeszcze zgody na powiadomienia.'}
                </p>
                <p className="text-sm">
                  Bez zgody przypomnienia się nie pojawią. Jeśli system nie pyta ponownie (po dwóch
                  odmowach Android przestaje pytać), użyj drugiego przycisku i włącz powiadomienia
                  dla Pigoowa.
                </p>
                <Button
                  onClick={() =>
                    void run(() => scheduler.requestPermission(), 'Nie udało się poprosić o zgodę.')
                  }
                >
                  Zezwól na powiadomienia
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    void run(
                      () => scheduler.openNotificationSettings(),
                      'Nie udało się otworzyć ustawień telefonu.',
                    )
                  }
                >
                  Otwórz ustawienia powiadomień
                </Button>
              </div>
            )}
            {exactAllowed === false && (
              <div className="space-y-2 rounded-control border border-line-card p-3">
                <p className="font-semibold">Alarmy mogą się spóźniać o kilka minut</p>
                <p className="text-sm">
                  Telefon nie pozwolił aplikacji na alarmy co do minuty. Zezwól na „Alarmy i
                  przypomnienia”, a przypomnienia o dawkach będą punktualne.
                </p>
                <Button
                  variant="secondary"
                  onClick={() =>
                    void run(
                      () => scheduler.openExactAlarmSettings(),
                      'Nie udało się otworzyć ustawień telefonu.',
                    )
                  }
                >
                  Otwórz ustawienia alarmów
                </Button>
              </div>
            )}
            {problem !== null && (
              <p role="alert" className="font-medium text-danger-700">
                {problem}
              </p>
            )}
            <div>
              <Button
                variant="secondary"
                disabled={off || permission !== 'granted'}
                onClick={() =>
                  void run(async () => {
                    await scheduler.sendTest();
                    setTestSent(true);
                  }, 'Nie udało się zaplanować próbnego powiadomienia.')
                }
              >
                Wyślij próbne powiadomienie
              </Button>
              {testSent && (
                <p role="status" className="mt-2 text-sm text-ink-muted">
                  Za kilka sekund powinno pojawić się powiadomienie. Jeśli go nie ma albo jest bez
                  dźwięku, sprawdź ustawienia powiadomień i tryb „Nie przeszkadzać”.
                </p>
              )}
            </div>
          </div>
        </ModuleCard>

        <ModuleCard title="Leki">
          <div className="space-y-4">
            <Toggle
              label="Przypominaj o dawkach"
              hint="Jedno powiadomienie na godzinę, także gdy kilka leków przypada o tej samej porze."
              checked={settings.doses}
              disabled={off}
              onChange={(doses) => {
                store.update({ doses });
              }}
            />
            <FormField
              label="Powtarzaj, dopóki nie otworzysz powiadomienia"
              hint="Dotknięcie powiadomienia ucisza jego powtórki. Dawkę oznaczasz w aplikacji."
            >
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

        <ModuleCard title="Dobrze wiedzieć">
          <ul className="list-disc space-y-2 pl-5">
            <li>
              Przypomnienie pomaga, ale niczego nie gwarantuje. Oszczędzanie baterii, tryb „Nie
              przeszkadzać” albo wyłączone powiadomienia mogą je wstrzymać lub wyciszyć.
            </li>
            <li>
              Aplikacja planuje przypomnienia na 7 dni do przodu i odnawia je przy każdym otwarciu.
              Otwórz ją przynajmniej raz w tygodniu.
            </li>
            <li>
              Przesunięcie powiadomienia palcem nie zatrzymuje powtórek. Zatrzymuje je dotknięcie
              powiadomienia albo oznaczenie dawki w aplikacji.
            </li>
            <li>Ustawienia dotyczą tego telefonu.</li>
          </ul>
        </ModuleCard>
      </div>
    </>
  );
}
