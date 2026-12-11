import type { Repositories } from './repositories';

/** Tells whoever listens that stored data was written. It carries no data: listeners read what they need. */
export interface ChangeBus {
  emit(): void;
  subscribe(listener: () => void): () => void;
}

export function createChangeBus(): ChangeBus {
  const listeners = new Set<() => void>();
  return {
    emit() {
      for (const listener of [...listeners]) listener();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

/**
 * The same repositories, but every write that succeeded is announced on `bus`. The reminders are renewed from it,
 * so a dose marked as taken stops its repeats at once and a new medication gets its reminders without restarting.
 * Reads, failed writes and the arguments are passed through untouched. The repositories are looked up on each call,
 * not here, so a test double that is replaced later still works.
 */
export function withChangeNotification(repositories: Repositories, bus: ChangeBus): Repositories {
  const announce = async <T>(write: Promise<T>): Promise<T> => {
    const result = await write;
    bus.emit();
    return result;
  };
  return {
    medications: {
      list: () => repositories.medications.list(),
      get: (id) => repositories.medications.get(id),
      create: (medication) => announce(repositories.medications.create(medication)),
      update: (medication) => announce(repositories.medications.update(medication)),
      remove: (id) => announce(repositories.medications.remove(id)),
    },
    doseLogs: {
      listByDateRange: (from, to) => repositories.doseLogs.listByDateRange(from, to),
      upsert: (log) => announce(repositories.doseLogs.upsert(log)),
      remove: (slot) => announce(repositories.doseLogs.remove(slot)),
      countForMedication: (id) => repositories.doseLogs.countForMedication(id),
    },
    appointments: {
      list: () => repositories.appointments.list(),
      get: (id) => repositories.appointments.get(id),
      create: (appointment) => announce(repositories.appointments.create(appointment)),
      update: (appointment) => announce(repositories.appointments.update(appointment)),
      remove: (id) => announce(repositories.appointments.remove(id)),
    },
    stockEvents: {
      list: () => repositories.stockEvents.list(),
      listForMedication: (id) => repositories.stockEvents.listForMedication(id),
      append: (event) => announce(repositories.stockEvents.append(event)),
      reverse: (id, reversedAt) => announce(repositories.stockEvents.reverse(id, reversedAt)),
      countForMedication: (id) => repositories.stockEvents.countForMedication(id),
    },
  };
}
