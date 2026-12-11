import type { Id } from '@/types/primitives';
import { getUserTimeZone, systemClock, type Clock } from '@/utils/clock';
import { createId } from '@/utils/id';
import { createChangeBus, withChangeNotification } from '../changeNotification';
import type { AppServices } from '../repositories';
import { createLocalDemoData } from './localDemoData';
import { createLocalRepositories } from './localRepositories';
import { createStorageMigration } from './migration';
import { createBrowserStorage, type KeyValueStorage } from './storage';

export interface LocalServicesOptions {
  /** Defaults to the browser's localStorage. Tests pass a fake. */
  storage?: KeyValueStorage;
  /** Defaults to the real time. */
  clock?: Clock;
  /** Defaults to the browser's time zone. */
  timeZone?: string;
  /** Defaults to random UUIDs. */
  createId?: () => Id;
}

/** Wires the browser-storage implementation of everything the application needs. */
export function createLocalServices(options: LocalServicesOptions = {}): AppServices {
  const storage = options.storage ?? createBrowserStorage();
  const clock = options.clock ?? systemClock;
  const timeZone = options.timeZone ?? getUserTimeZone();
  const changes = createChangeBus();
  const demoData = createLocalDemoData({ storage, clock, timeZone });
  return {
    clock,
    timeZone,
    createId: options.createId ?? createId,
    repositories: withChangeNotification(createLocalRepositories(storage), changes),
    demoData: {
      loadDemoData: async () => {
        await demoData.loadDemoData();
        changes.emit();
      },
      resetDemoData: async () => {
        await demoData.resetDemoData();
        changes.emit();
      },
    },
    // Not run here: the application runs it once, before it renders (src/main.tsx).
    storageMigration: createStorageMigration(storage, clock),
    changes,
  };
}
