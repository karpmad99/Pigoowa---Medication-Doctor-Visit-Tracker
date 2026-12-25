import { Capacitor, registerPlugin } from '@capacitor/core';
import type { LocalNotificationSchema } from '@capacitor/local-notifications';
import { assignNotificationIds } from '@/features/reminders/logic/notificationIds';
import {
  unsupportedScheduler,
  type OpenedReminder,
  type ReminderAction,
  type ReminderPermission,
  type ReminderScheduler,
} from '@/features/reminders/scheduler';
import type { PlannedReminder, ReminderKind, ReminderSound } from '@/features/reminders/types';
import { timestampToMs } from '@/utils/date';
import { getLocale, t } from '@/i18n/translate';

/**
 * The phone's own functions that Capacitor has no ready plugin for
 * (android/app/src/main/java/pl/pigoowa/PigoowaDevicePlugin.java): notification channels with the alarm sound,
 * the alarm volume, and the application's settings screen.
 */
interface PigoowaDevicePlugin {
  createChannels(options: {
    channels: Record<ReminderKind, { name: string; description: string }>;
    alarmSuffix: string;
  }): Promise<void>;
  getAlarmVolume(): Promise<{ level: number; max: number }>;
  setAlarmVolume(options: { level: number }): Promise<void>;
  previewAlarm(): Promise<void>;
  openNotificationSettings(): Promise<void>;
}
const device = registerPlugin<PigoowaDevicePlugin>('PigoowaDevice');

const TEST_NOTIFICATION_ID = 2_000_000_000;
const TEST_DELAY_MS = 5000;
/**
 * When the phone answers a permission request faster than a person could, no question was shown: the system stops
 * asking after the second refusal.
 */
const NO_DIALOG_MS = 500;

/** The channel of a kind of reminder and a sound: created natively, with these ids (see the plugin). */
function channelId(kind: ReminderKind, sound: ReminderSound): string {
  return `pigoowa.${kind}.${sound}`;
}

// The plugin is loaded only on the phone, so the web build never downloads it.
// The plugin object is handed out inside a holder, never returned bare from an async function: it is a Proxy that
// answers every property, `then` included, so a promise resolved with it would treat it as a promise and wait for
// ever (the phone then seems not to answer anything).
async function plugin() {
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  return { notifications: LocalNotifications };
}

function toPermission(state: string): ReminderPermission {
  return state === 'granted' ? 'granted' : state === 'denied' ? 'denied' : 'prompt';
}

interface NotificationExtra {
  route: string;
  slotKey: string | null;
  kind: ReminderKind;
  dose: PlannedReminder['dose'];
}

/** The buttons under a dose notification. The ids come back with the tap (`actionId`). */
const DOSE_ACTION_TYPE = 'pigoowa-dose';
const TAKEN_ACTION = 'taken';
const SNOOZE_ACTION = 'snooze';
const SNOOZE_30_ACTION = 'snooze30';

function toReminderAction(actionId: unknown): ReminderAction {
  if (actionId === TAKEN_ACTION) return 'taken';
  if (actionId === SNOOZE_ACTION) return 'snooze';
  if (actionId === SNOOZE_30_ACTION) return 'snooze30';
  return 'open';
}

function readDose(value: unknown): PlannedReminder['dose'] {
  if (typeof value !== 'object' || value === null) return null;
  const { medicationId, date, time } = value as Record<string, unknown>;
  return typeof medicationId === 'string' && typeof date === 'string' && typeof time === 'string'
    ? ({ medicationId, date, time } as PlannedReminder['dose'])
    : null;
}

function readExtra(extra: unknown): NotificationExtra | null {
  if (typeof extra !== 'object' || extra === null) return null;
  const { route, slotKey, kind, dose } = extra as Record<string, unknown>;
  if (typeof route !== 'string') return null;
  return {
    route,
    slotKey: typeof slotKey === 'string' ? slotKey : null,
    kind: kind === 'dose' || kind === 'appointment' || kind === 'stock' ? kind : 'dose',
    dose: readDose(dose),
  };
}

async function registerActions(): Promise<void> {
  const { notifications } = await plugin();
  await notifications.registerActionTypes({
    types: [
      {
        id: DOSE_ACTION_TYPE,
        actions: [
          { id: TAKEN_ACTION, title: t('Przyjęto') },
          { id: SNOOZE_ACTION, title: t('Drzemka') },
          { id: SNOOZE_30_ACTION, title: t('Za 30 min') },
        ],
      },
    ],
  });
}

let channelsReady: { locale: string; ready: Promise<void> } | null = null;
/** Creates the channels and the notification buttons, in the language of the application (again after it changed). */
function ensureChannels(): Promise<void> {
  const locale = getLocale();
  if (channelsReady?.locale === locale) return channelsReady.ready;
  const ready = Promise.all([
    device.createChannels({
      channels: {
        dose: {
          name: t('Przypomnienia o lekach'),
          description: t('Czas na zaplanowane dawki leków'),
        },
        appointment: {
          name: t('Wizyty u lekarza'),
          description: t('Przypomnienia o zaplanowanych wizytach'),
        },
        stock: { name: t('Zapas leków'), description: t('Ostrzeżenia, że lek się kończy') },
      },
      alarmSuffix: t('alarm'),
    }),
    // Without the buttons the reminders still ring: a failure here must not take them away.
    registerActions().catch(() => undefined),
  ])
    .then(() => undefined)
    .catch((error: unknown) => {
      channelsReady = null;
      throw error;
    });
  channelsReady = { locale, ready };
  return ready;
}

function toSchema(
  reminder: PlannedReminder,
  id: number,
  exact: boolean,
  sound: ReminderSound,
): LocalNotificationSchema {
  const extra: NotificationExtra = {
    route: reminder.route,
    slotKey: reminder.slotKey,
    kind: reminder.kind,
    dose: reminder.dose,
  };
  return {
    id,
    title: reminder.title,
    body: reminder.body,
    largeBody: reminder.body,
    channelId: channelId(reminder.kind, sound),
    schedule: { at: new Date(timestampToMs(reminder.at)), allowWhileIdle: true },
    // Asked for explicitly (never left to the default): with the default, the plugin opens the system settings screen
    // whenever exact alarms are not allowed, and that must never happen while the plan is renewed in the background.
    isExactNotification: exact,
    ...(reminder.kind === 'dose' ? { actionTypeId: DOSE_ACTION_TYPE } : {}),
    extra,
  };
}

async function exactAlarmsAllowed(): Promise<boolean> {
  try {
    return (
      (await (await plugin()).notifications.checkExactNotificationSetting()).exact_alarm ===
      'granted'
    );
  } catch {
    return true;
  }
}

function createCapacitorScheduler(): ReminderScheduler {
  return {
    isSupported: () => true,

    async checkPermission() {
      return toPermission((await (await plugin()).notifications.checkPermissions()).display);
    },

    async requestPermission() {
      const { notifications } = await plugin();
      const before = toPermission((await notifications.checkPermissions()).display);
      if (before === 'granted') return before;
      const asked = Date.now();
      const answer = toPermission((await notifications.requestPermissions()).display);
      // No question was shown (the system stopped asking): the settings screen is the only way left.
      if (answer !== 'granted' && Date.now() - asked < NO_DIALOG_MS) {
        await device.openNotificationSettings();
      }
      return answer;
    },

    canScheduleExact: exactAlarmsAllowed,

    async openExactAlarmSettings() {
      await (await plugin()).notifications.changeExactNotificationSetting();
    },

    async replaceAll(reminders, sound) {
      const { notifications } = await plugin();
      await ensureChannels();
      const exact = await exactAlarmsAllowed();
      const ids = assignNotificationIds(reminders.map((reminder) => reminder.key));
      const wanted = new Set(ids.values());

      // Schedule first, drop afterwards: scheduling an id that already exists replaces it, so a failure half
      // way never leaves the phone with fewer reminders than before.
      if (reminders.length > 0) {
        await notifications.schedule({
          notifications: reminders.map((reminder) =>
            toSchema(reminder, ids.get(reminder.key) ?? 0, exact, sound),
          ),
        });
      }
      const pending = await notifications.getPending();
      const stale = pending.notifications.filter(
        (notification) => notification.id !== TEST_NOTIFICATION_ID && !wanted.has(notification.id),
      );
      if (stale.length > 0) {
        await notifications.cancel({ notifications: stale.map(({ id }) => ({ id })) });
      }
    },

    async cancelSlot(slotKey) {
      const { notifications } = await plugin();
      const pending = await notifications.getPending();
      const same = pending.notifications.filter(
        (notification) => readExtra(notification.extra)?.slotKey === slotKey,
      );
      if (same.length > 0)
        await notifications.cancel({ notifications: same.map(({ id }) => ({ id })) });
    },

    async sendTest(sound) {
      const { notifications } = await plugin();
      await ensureChannels();
      await notifications.schedule({
        notifications: [
          {
            id: TEST_NOTIFICATION_ID,
            title: t('Pigoowa: próba powiadomienia'),
            body: t(
              'Tak będzie wyglądać przypomnienie o leku. Jeśli to widzisz i słyszysz, wszystko działa.',
            ),
            channelId: channelId('dose', sound),
            schedule: { at: new Date(Date.now() + TEST_DELAY_MS), allowWhileIdle: true },
            isExactNotification: await exactAlarmsAllowed(),
            extra: {
              route: '/reminders',
              slotKey: null,
              kind: 'dose',
              dose: null,
            } satisfies NotificationExtra,
          },
        ],
      });
    },

    async getAlarmVolume() {
      try {
        return await device.getAlarmVolume();
      } catch {
        return null;
      }
    },

    async setAlarmVolume(level) {
      await device.setAlarmVolume({ level });
    },

    async previewAlarm() {
      await device.previewAlarm();
    },

    onOpened(handler) {
      let removed = false;
      let remove: (() => Promise<void>) | null = null;
      void plugin().then(async ({ notifications }) => {
        const listener = await notifications.addListener(
          'localNotificationActionPerformed',
          ({ notification, actionId }) => {
            const extra = readExtra(notification.extra);
            if (extra !== null)
              handler({
                route: extra.route,
                slotKey: extra.slotKey,
                action: toReminderAction(actionId),
                dose: extra.dose,
              } satisfies OpenedReminder);
          },
        );
        remove = () => listener.remove();
        if (removed) await remove();
      });
      return () => {
        removed = true;
        if (remove !== null) void remove();
      };
    },
  };
}

/** The scheduler of this device: the phone's alarm system inside the Android app, nothing in a browser. */
export function createReminderScheduler(): ReminderScheduler {
  return Capacitor.isNativePlatform() ? createCapacitorScheduler() : unsupportedScheduler;
}
