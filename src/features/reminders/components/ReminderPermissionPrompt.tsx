import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { useReminderServices, useReminderSettings } from '../context';
import { useReminderAccess } from '../useReminderAccess';
import { t } from '@/i18n/translate';

/**
 * Asked when the application opens (Android app only): the phone's own question for notification access, then, if
 * the phone needs it, the screen that allows alarms at the exact minute. One button leads through whatever is
 * missing; "Nie teraz" hides it until the next start. Nothing is shown when everything is already allowed.
 */
export function ReminderPermissionPrompt() {
  const { scheduler } = useReminderServices();
  const settings = useReminderSettings();
  const { access, error: checkError, refresh } = useReminderAccess();
  const [dismissed, setDismissed] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  if (!scheduler.isSupported() || !settings.enabled || access === null) return null;
  const needsNotifications = access.permission !== 'granted';
  const needsExact = !access.exact;
  if (!needsNotifications && !needsExact) return null;

  const act = async () => {
    setActionError(null);
    try {
      if (needsNotifications) await scheduler.requestPermission();
      else await scheduler.openExactAlarmSettings();
    } catch (failure) {
      // The question is asked again at the next start; meanwhile the person (and whoever helps) can see why not.
      setActionError(failure instanceof Error ? failure.message : String(failure));
    }
    refresh();
  };

  return (
    <Dialog
      open={!dismissed}
      onClose={() => {
        setDismissed(true);
      }}
      title={t('Włącz przypomnienia o lekach')}
      footer={
        <>
          <Button
            variant="secondary"
            onClick={() => {
              setDismissed(true);
            }}
          >
            {t('Nie teraz')}
          </Button>
          <Button
            data-autofocus
            onClick={() => {
              void act();
            }}
          >
            {needsNotifications ? t('Włącz powiadomienia') : t('Włącz dokładne alarmy')}
          </Button>
        </>
      }
    >
      {needsNotifications ? (
        <p className="text-base">
          {t(
            'Pigoowa przypomni Ci o lekach, wizytach u lekarza i kończących się zapasach. Do tego potrzebuje Twojej zgody na powiadomienia.',
          )}
        </p>
      ) : (
        <p className="text-base">
          {t(
            'Żeby leki były przypominane co do minuty, telefon musi pozwolić aplikacji na dokładne alarmy. Włącz tam przełącznik przy Pigoowa.',
          )}
        </p>
      )}
      {(actionError ?? checkError) !== null && (
        <p role="alert" className="text-sm text-danger-700">
          {t('Telefon odpowiedział błędem:')} {actionError ?? checkError}
        </p>
      )}
    </Dialog>
  );
}
