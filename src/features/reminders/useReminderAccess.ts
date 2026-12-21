import { useCallback, useEffect, useState } from 'react';
import { useReminderServices } from './context';
import type { ReminderPermission } from './scheduler';
import { t } from '@/i18n/translate';

/** Tells every screen that shows the phone's answer (the start-up question and the settings page) to read it again. */
const CHANGED_EVENT = 'pigoowa:reminder-access-changed';

/** How long the phone gets to answer before the application goes on as if nothing was allowed yet. */
export const ACCESS_CHECK_TIMEOUT_MS = 4000;

function withTimeout<T>(promise: Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(t('telefon nie odpowiedział na pytanie o uprawnienia')));
    }, ACCESS_CHECK_TIMEOUT_MS);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (failure: unknown) => {
        clearTimeout(timer);
        reject(failure instanceof Error ? failure : new Error(String(failure)));
      },
    );
  });
}

export interface ReminderAccess {
  /** What the phone lets the application do for reminders. */
  permission: ReminderPermission;
  /** Whether alarms may ring at the exact minute (`true` where it does not apply). */
  exact: boolean;
}

/**
 * What the phone currently allows, read when the screen opens and again whenever the application comes back to
 * the front (the person may have changed it in the phone's settings). `null` until the first answer, and always
 * `null` where reminders are not supported. `refresh` asks again after the application itself changed something.
 */
export function useReminderAccess(): {
  access: ReminderAccess | null;
  /** What the phone said when it could not be asked (then `access` assumes nothing is allowed yet). */
  error: string | null;
  refresh: () => void;
} {
  const { scheduler } = useReminderServices();
  const supported = scheduler.isSupported();
  const [access, setAccess] = useState<ReminderAccess | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supported) return;
    let active = true;
    const load = () => {
      void withTimeout(Promise.all([scheduler.checkPermission(), scheduler.canScheduleExact()]))
        .then(([permission, exact]) => {
          if (!active) return;
          setAccess({ permission, exact });
          setError(null);
        })
        .catch((failure: unknown) => {
          if (!active) return;
          // Not knowing is not a reason to say nothing: ask the person as if nothing was allowed yet.
          setAccess({ permission: 'prompt', exact: true });
          setError(failure instanceof Error ? failure.message : String(failure));
        });
    };
    load();
    const onVisible = () => {
      if (document.visibilityState === 'visible') load();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener(CHANGED_EVENT, load);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener(CHANGED_EVENT, load);
    };
  }, [supported, scheduler]);

  const refresh = useCallback(() => {
    window.dispatchEvent(new Event(CHANGED_EVENT));
  }, []);
  return { access, error, refresh };
}
