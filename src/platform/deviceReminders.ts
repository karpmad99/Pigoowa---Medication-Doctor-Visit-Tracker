import { createAcknowledgedSlots } from '@/features/reminders/acknowledgements';
import type { ReminderServices } from '@/features/reminders/context';
import { createReminderSettingsStore } from '@/features/reminders/settings';
import { createSnoozedSlots } from '@/features/reminders/snoozes';
import { createBrowserStorage } from '@/services/local/storage';
import { createReminderScheduler } from './capacitorScheduler';

/** The reminder services of this device: the phone's alarms (or none in a browser) and settings kept in its storage. */
export function createDeviceReminderServices(): ReminderServices {
  const storage = createBrowserStorage();
  return {
    scheduler: createReminderScheduler(),
    settings: createReminderSettingsStore(storage),
    acknowledged: createAcknowledgedSlots(storage),
    snoozed: createSnoozedSlots(storage),
  };
}
