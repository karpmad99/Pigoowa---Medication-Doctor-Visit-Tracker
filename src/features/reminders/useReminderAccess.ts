import { useCallback, useEffect, useState } from 'react';
import { useReminderServices } from './context';
import type { ReminderPermission } from './scheduler';

/** Tells every screen that shows the phone's answer (the start-up question and the settings page) to read it again. */
const CHANGED_EVENT = 'pigoowa:reminder-access-changed';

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
export function useReminderAccess(): { access: ReminderAccess | null; refresh: () => void } {
  const { scheduler } = useReminderServices();
  const supported = scheduler.isSupported();
  const [access, setAccess] = useState<ReminderAccess | null>(null);

  useEffect(() => {
    if (!supported) return;
    let active = true;
    const load = () => {
      void Promise.all([scheduler.checkPermission(), scheduler.canScheduleExact()])
        .then(([permission, exact]) => {
          if (active) setAccess({ permission, exact });
        })
        .catch(() => undefined);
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
  return { access, refresh };
}
