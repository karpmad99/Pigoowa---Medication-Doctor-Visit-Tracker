import { createContext, useContext, useSyncExternalStore } from 'react';
import { createDeviceReminderServices } from '@/platform/deviceReminders';
import type { AcknowledgedSlots } from './acknowledgements';
import type { ReminderScheduler } from './scheduler';
import type { SnoozedSlots } from './snoozes';
import type { ReminderSettingsStore } from './settings';
import type { ReminderSettings } from './types';

export interface ReminderServices {
  scheduler: ReminderScheduler;
  settings: ReminderSettingsStore;
  acknowledged: AcknowledgedSlots;
  snoozed: SnoozedSlots;
}

/** Tests put their own here; the application uses the ones for this device (below). */
export const ReminderServicesContext = createContext<ReminderServices | null>(null);

let deviceServices: ReminderServices | null = null;

function getDeviceServices(): ReminderServices {
  deviceServices ??= createDeviceReminderServices();
  return deviceServices;
}

export function useReminderServices(): ReminderServices {
  return useContext(ReminderServicesContext) ?? getDeviceServices();
}

export function useReminderSettings(): ReminderSettings {
  const { settings } = useReminderServices();
  return useSyncExternalStore(
    (listener) => settings.subscribe(listener),
    () => settings.get(),
  );
}
