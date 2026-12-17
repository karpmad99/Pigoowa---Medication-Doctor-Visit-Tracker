import { Capacitor, registerPlugin } from '@capacitor/core';
import type { LocalNotificationSchema } from '@capacitor/local-notifications';
import { assignNotificationIds } from '@/features/reminders/logic/notificationIds';
import {
  unsupportedScheduler,
  type OpenedReminder,
  type ReminderPermission,
  type ReminderScheduler,
} from '@/features/reminders/scheduler';
import type { PlannedReminder, ReminderKind } from '@/features/reminders/types';
import { timestampToMs } from '@/utils/date';

/** Small native helper of this app (android/.../AppSettingsPlugin.java): opens the phone's settings screens. */
interface AppSettingsPlugin {
  openNotificationSettings(): Promise<void>;
}
const appSettings = registerPlugin<AppSettingsPlugin>('AppSettings');

const TEST_NOTIFICATION_ID = 2_000_000_000;
const TEST_DELAY_MS = 5000;

const channels: Record<
  ReminderKind,
  { id: string; name: string; description: string; importance: 3 | 4 | 5 }
> = {
  dose: {
    id: 'pigoowa-doses',
    name: 'Przypomnienia o lekach',
    description: 'Czas na zaplanowane dawki leków',
    importance: 5,
  },
  appointment: {
    id: 'pigoowa-appointments',
    name: 'Wizyty u lekarza',
    description: 'Przypomnienia o zaplanowanych wizytach',
    importance: 4,
  },
  stock: {
    id: 'pigoowa-stock',
    name: 'Zapas leków',
    description: 'Ostrzeżenia, że lek się kończy',
    importance: 4,
  },
};

// The plugin is loaded only on the phone, so the web build never downloads it.
async function plugin() {
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  return LocalNotifications;
}

function toPermission(state: string): ReminderPermission {
  return state === 'granted' ? 'granted' : state === 'denied' ? 'denied' : 'prompt';
}

interface NotificationExtra {
  route: string;
  slotKey: string | null;
  kind: ReminderKind;
}

function readExtra(extra: unknown): NotificationExtra | null {
  if (typeof extra !== 'object' || extra === null) return null;
  const { route, slotKey, kind } = extra as Record<string, unknown>;
  if (typeof route !== 'string') return null;
  return {
    route,
    slotKey: typeof slotKey === 'string' ? slotKey : null,
    kind: kind === 'dose' || kind === 'appointment' || kind === 'stock' ? kind : 'dose',
  };
}

let channelsReady: Promise<void> | null = null;
function ensureChannels(): Promise<void> {
  channelsReady ??= (async () => {
    const notifications = await plugin();
    for (const channel of Object.values(channels)) {
      await notifications.createChannel({
        ...channel,
        visibility: 1,
        vibration: true,
        lights: true,
      });
    }
  })().catch((error: unknown) => {
    channelsReady = null;
    throw error;
  });
  return channelsReady;
}

function toSchema(reminder: PlannedReminder, id: number, exact: boolean): LocalNotificationSchema {
  const extra: NotificationExtra = {
    route: reminder.route,
    slotKey: reminder.slotKey,
    kind: reminder.kind,
  };
  return {
    id,
    title: reminder.title,
    body: reminder.body,
    largeBody: reminder.body,
    channelId: channels[reminder.kind].id,
    schedule: { at: new Date(timestampToMs(reminder.at)), allowWhileIdle: true },
    // Asked for explicitly (never left to the default): with the default, the plugin opens the system settings screen
    // whenever exact alarms are not allowed, and that must never happen while the plan is renewed in the background.
    isExactNotification: exact,
    extra,
  };
}

async function exactAlarmsAllowed(): Promise<boolean> {
  try {
    return (await (await plugin()).checkExactNotificationSetting()).exact_alarm === 'granted';
  } catch {
    return true;
  }
}

function createCapacitorScheduler(): ReminderScheduler {
  return {
    isSupported: () => true,

    async checkPermission() {
      return toPermission((await (await plugin()).checkPermissions()).display);
    },

    async requestPermission() {
      return toPermission((await (await plugin()).requestPermissions()).display);
    },

    canScheduleExact: exactAlarmsAllowed,

    async openExactAlarmSettings() {
      await (await plugin()).changeExactNotificationSetting();
    },

    async openNotificationSettings() {
      await appSettings.openNotificationSettings();
    },

    async replaceAll(reminders) {
      const notifications = await plugin();
      await ensureChannels();
      const exact = await exactAlarmsAllowed();
      const ids = assignNotificationIds(reminders.map((reminder) => reminder.key));
      const wanted = new Set(ids.values());

      // Schedule first, drop afterwards: scheduling an id that already exists replaces it, so a failure half
      // way never leaves the phone with fewer reminders than before.
      if (reminders.length > 0) {
        await notifications.schedule({
          notifications: reminders.map((reminder) =>
            toSchema(reminder, ids.get(reminder.key) ?? 0, exact),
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
      const notifications = await plugin();
      const pending = await notifications.getPending();
      const same = pending.notifications.filter(
        (notification) => readExtra(notification.extra)?.slotKey === slotKey,
      );
      if (same.length > 0)
        await notifications.cancel({ notifications: same.map(({ id }) => ({ id })) });
    },

    async sendTest() {
      const notifications = await plugin();
      await ensureChannels();
      await notifications.schedule({
        notifications: [
          {
            id: TEST_NOTIFICATION_ID,
            title: 'Pigoowa: próba powiadomienia',
            body: 'Tak będzie wyglądać przypomnienie o leku. Jeśli to widzisz i słyszysz, wszystko działa.',
            channelId: channels.dose.id,
            schedule: { at: new Date(Date.now() + TEST_DELAY_MS), allowWhileIdle: true },
            isExactNotification: await exactAlarmsAllowed(),
            extra: { route: '/reminders', slotKey: null, kind: 'dose' } satisfies NotificationExtra,
          },
        ],
      });
    },

    onOpened(handler) {
      let removed = false;
      let remove: (() => Promise<void>) | null = null;
      void plugin().then(async (notifications) => {
        const listener = await notifications.addListener(
          'localNotificationActionPerformed',
          ({ notification }) => {
            const extra = readExtra(notification.extra);
            if (extra !== null)
              handler({ route: extra.route, slotKey: extra.slotKey } satisfies OpenedReminder);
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
