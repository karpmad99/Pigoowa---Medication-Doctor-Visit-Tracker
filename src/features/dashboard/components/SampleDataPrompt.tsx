import { useState } from 'react';
import { useAppMode } from '@/app/appMode';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAppointments } from '@/features/appointments/hooks/useAppointments';
import { useServices } from '@/hooks/useServices';
import { t } from '@/i18n/translate';
import { isNativeApp } from '@/platform/nativeApp';

/**
 * An offer, only on the website demonstration and only while nothing has been entered, to fill the
 * app with the fictional demo data, so a visitor sees a lived-in app instead of empty screens. It
 * never shows once there is anything stored (loading replaces everything, so nothing of the
 * visitor's is ever overwritten), and never in the Android app or in an account.
 */
export function SampleDataPrompt({
  medicationsEmpty,
  onLoaded,
}: {
  medicationsEmpty: boolean;
  onLoaded: () => void;
}) {
  const mode = useAppMode();
  const { demoData } = useServices();
  const appointments = useAppointments();
  const [isLoading, setIsLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const nothingStored = medicationsEmpty && appointments.data?.length === 0;
  if (isNativeApp() || mode.kind !== 'demo' || !nothingStored) return null;

  const load = () => {
    setIsLoading(true);
    setFailed(false);
    demoData
      .loadDemoData()
      .then(onLoaded)
      .catch(() => {
        setFailed(true);
        setIsLoading(false);
      });
  };

  return (
    <Card as="section" aria-labelledby="sample-data-title" className="space-y-3">
      <h2 id="sample-data-title" className="text-lg font-semibold">
        {t('Chcesz zobaczyć aplikację w użyciu?')}
      </h2>
      <p className="text-ink-muted">
        {t(
          'To wersja demonstracyjna. Wczytaj fikcyjne leki, dawki i wizyty, żeby zobaczyć, jak wygląda aplikacja z danymi. Możesz je później usunąć.',
        )}
      </p>
      <Button isLoading={isLoading} onClick={load}>
        {t('Wczytaj przykładowe dane')}
      </Button>
      {failed && (
        <p role="alert" className="text-danger-700">
          {t('Nie udało się wczytać przykładowych danych.')}
        </p>
      )}
    </Card>
  );
}
