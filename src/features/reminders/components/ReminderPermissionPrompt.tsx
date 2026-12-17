import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { useReminderServices, useReminderSettings } from '../context';
import { useReminderAccess } from '../useReminderAccess';

/**
 * Asked when the application opens (Android app only): the phone's own question for notification access, then, if
 * the phone needs it, the screen that allows alarms at the exact minute. One button leads through whatever is
 * missing; "Nie teraz" hides it until the next start. Nothing is shown when everything is already allowed.
 */
export function ReminderPermissionPrompt() {
  const { scheduler } = useReminderServices();
  const settings = useReminderSettings();
  const { access, refresh } = useReminderAccess();
  const [dismissed, setDismissed] = useState(false);

  if (!scheduler.isSupported() || !settings.enabled || access === null) return null;
  const needsNotifications = access.permission !== 'granted';
  const needsExact = !access.exact;
  if (!needsNotifications && !needsExact) return null;

  const act = async () => {
    try {
      if (needsNotifications) await scheduler.requestPermission();
      else await scheduler.openExactAlarmSettings();
    } catch {
      // The phone refused to open the screen; the question is asked again at the next start.
    }
    refresh();
  };

  return (
    <Dialog
      open={!dismissed}
      onClose={() => {
        setDismissed(true);
      }}
      title="Włącz przypomnienia o lekach"
      footer={
        <>
          <Button
            variant="secondary"
            onClick={() => {
              setDismissed(true);
            }}
          >
            Nie teraz
          </Button>
          <Button
            data-autofocus
            onClick={() => {
              void act();
            }}
          >
            {needsNotifications ? 'Włącz powiadomienia' : 'Włącz dokładne alarmy'}
          </Button>
        </>
      }
    >
      {needsNotifications ? (
        <p className="text-base">
          Pigoowa przypomni Ci o lekach, wizytach u lekarza i kończących się zapasach. Do tego
          potrzebuje Twojej zgody na powiadomienia.
        </p>
      ) : (
        <p className="text-base">
          Żeby leki były przypominane co do minuty, telefon musi pozwolić aplikacji na dokładne
          alarmy. Włącz tam przełącznik przy Pigoowa.
        </p>
      )}
    </Dialog>
  );
}
