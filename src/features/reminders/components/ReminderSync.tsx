import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { timestampFromMs, timestampToMs } from '@/utils/date';
import { useServices } from '@/hooks/useServices';
import { useReminderServices, useReminderSettings } from '../context';
import { recordDoseTaken } from '../takeDoseFromReminder';
import { syncReminders } from '../syncReminders';

/** The second button under a dose notification always puts the reminder off by this much. */
const LONG_SNOOZE_MINUTES = 30;

/** Waits for a burst of changes (a form saves several records) to settle before the plan is renewed. */
const SETTLE_MS = 400;

/**
 * Keeps the phone's reminders in step with the data. It draws nothing, and does nothing at all where reminders
 * are not supported (a browser). The plan is renewed when the application opens, comes back to the front, after
 * every successful write, and when the settings change. A failure here is swallowed: reminders are an extra and
 * must never break the screens; the settings page shows when they cannot be scheduled.
 */
export function ReminderSync() {
  const services = useServices();
  const { scheduler, snoozed } = useReminderServices();
  const settings = useReminderSettings();
  const navigate = useNavigate();
  const supported = scheduler.isSupported();

  useEffect(() => {
    if (!supported) return;
    // One renewal at a time; a request that comes in meanwhile makes it run once more, with the newest data.
    const state = { running: false, again: false, stopped: false };
    const wantsAnother = () => state.again && !state.stopped;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const run = async () => {
      if (state.running) {
        state.again = true;
        return;
      }
      state.running = true;
      try {
        do {
          state.again = false;
          await syncReminders({
            services,
            scheduler,
            settings,
            snoozedSlots: snoozed.get(),
          });
        } while (wantsAnother());
      } catch {
        // See above: never a reason to disturb the screen.
      } finally {
        state.running = false;
      }
    };
    const soon = () => {
      clearTimeout(timer);
      timer = setTimeout(() => void run(), SETTLE_MS);
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') soon();
    };

    void run();
    const unsubscribeBus = services.changes.subscribe(soon);
    const unsubscribeSnoozes = snoozed.subscribe(soon);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      state.stopped = true;
      clearTimeout(timer);
      unsubscribeBus();
      unsubscribeSnoozes();
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [supported, services, scheduler, settings, snoozed]);

  useEffect(() => {
    if (!supported) return;
    return scheduler.onOpened(({ route, slotKey, action, dose }) => {
      const silence = () => {
        if (slotKey !== null) void scheduler.cancelSlot(slotKey).catch(() => undefined);
      };
      if ((action === 'snooze' || action === 'snooze30') && slotKey !== null) {
        const minutes = action === 'snooze30' ? LONG_SNOOZE_MINUTES : settings.snoozeMinutes;
        // The series starts again later; what is pending now is dropped and the renewed plan puts it back.
        silence();
        snoozed.set(
          slotKey,
          timestampFromMs(timestampToMs(services.clock.now()) + minutes * 60_000),
        );
        return;
      }
      if (action === 'taken' && dose !== null) {
        silence();
        void recordDoseTaken(services, dose)
          .catch(() => undefined)
          .finally(() => {
            void navigate('/doses');
          });
        return;
      }
      // A tap on the notification itself only opens the page: it is not an answer, so the repeats go on until
      // "Przyjęto", a record of the dose, or "Drzemka" says what happened.
      void navigate(route);
    });
  }, [supported, scheduler, snoozed, navigate, services, settings.snoozeMinutes]);

  return null;
}
