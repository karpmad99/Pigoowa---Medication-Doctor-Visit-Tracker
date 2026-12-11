import type { Appointment } from '@/features/appointments/types';
import type { DoseLog, DoseSlot } from '@/features/doses/types';
import type { Medication } from '@/features/medications/types';
import type { StockEvent } from '@/features/stock/types';
import type { Id, LocalDate, Timestamp } from '@/types/primitives';
import type { Clock } from '@/utils/clock';
import type { ChangeBus } from './changeNotification';
import type { StorageMigration } from './migrationReport';

// The contract between the application and wherever data lives. The UI and the data hooks know
// only these interfaces. Today the implementation keeps data in the browser (`./local`); stage 11
// adds a Supabase one that must pass the same contract tests (`./contract`).
//
// Rules shared by all repositories:
// - Every method is async and fails by rejecting with a `RepositoryError` (see ./errors).
// - Callers supply ids and timestamps (created with `createId()` and the clock), exactly as the
//   Stage 2 domain functions expect. Repositories store what they are given after validating it;
//   they contain no business rules.
// - Returned objects are copies. Changing one never changes what is stored.
// - A repository never "fixes" or silently overwrites data it cannot understand.

export interface MedicationRepository {
  /** All medications, ordered by name (Polish alphabet), then id. */
  list(): Promise<Medication[]>;
  /** Rejects with `not-found` if there is no such medication. */
  get(id: Id): Promise<Medication>;
  /** Rejects with `duplicate-id` if the id is taken, `invalid-input` if the medication is invalid. */
  create(medication: Medication): Promise<Medication>;
  /** Replaces the stored medication with the same id. Intake history is not touched. Rejects with `not-found`. */
  update(medication: Medication): Promise<Medication>;
  /**
   * Permanently deletes the medication AND its intake history and stock events (PROJECT_SPEC
   * DEC-09, DEC-47), rolling back if a later write fails. Ending a
   * medication with an end date, via `update`, is the way to keep the history. Rejects with `not-found`.
   */
  remove(id: Id): Promise<void>;
}

export interface DoseLogRepository {
  /** Records whose scheduled date lies in [from, to], both inclusive, ordered by date, time, medication id, id. */
  listByDateRange(from: LocalDate, to: LocalDate): Promise<DoseLog[]>;
  /**
   * Stores the record: inserts it, or replaces the record with the same id. There is at most one
   * record per slot (medication, date, time): a different record already in that slot rejects with
   * `duplicate-slot` instead of being overwritten. The medication must exist (`missing-reference`).
   */
  upsert(log: DoseLog): Promise<DoseLog>;
  /** Removes the record in this slot. Removing a slot that has no record succeeds and does nothing (undo is repeatable). */
  remove(slot: DoseSlot): Promise<void>;
  /**
   * How many intake records belong to the medication, over all dates. This is what deleting the
   * medication would permanently destroy, so the UI can say so before asking for confirmation.
   * An id that has no records (including an unknown id) counts 0; it is not an error.
   */
  countForMedication(medicationId: Id): Promise<number>;
}

export interface AppointmentRepository {
  /** All appointments, ordered by date and time, then id. */
  list(): Promise<Appointment[]>;
  /** Rejects with `not-found`. */
  get(id: Id): Promise<Appointment>;
  /** Rejects with `duplicate-id` or `invalid-input`. */
  create(appointment: Appointment): Promise<Appointment>;
  /** Replaces the appointment with the same id (this is also how its status changes). Rejects with `not-found`. */
  update(appointment: Appointment): Promise<Appointment>;
  /** Rejects with `not-found`. */
  remove(id: Id): Promise<void>;
}

export interface StockEventRepository {
  /** Every event, oldest first (by `recordedAt`, then id). */
  list(): Promise<StockEvent[]>;
  /** The events of one medication, oldest first. An unknown id has none (not an error). */
  listForMedication(medicationId: Id): Promise<StockEvent[]>;
  /**
   * Appends an event: ONE write to ONE collection. Rejects with `duplicate-id` if the id is taken
   * (so an operation repeated with the same id, such as a double submit, cannot record twice),
   * `missing-reference` if the medication does not exist, `invalid-input` if the event is invalid.
   * The repository holds no business rule: that a refill needs a baseline and uses the stock unit
   * is checked by the caller (`src/features/stock/logic`).
   */
  append(event: StockEvent): Promise<StockEvent>;
  /**
   * Marks the event as reversed at `reversedAt`: it stays in the history and no longer counts.
   * Reversing an event that is already reversed changes nothing and returns it as it is. Events are
   * never deleted by this repository (only together with their medication). Rejects with
   * `not-found`, and with `invalid-input` for a moment before the event was recorded.
   */
  reverse(id: Id, reversedAt: Timestamp): Promise<StockEvent>;
  /** How many events belong to the medication: what deleting it would destroy along with it. */
  countForMedication(medicationId: Id): Promise<number>;
}

export interface Repositories {
  medications: MedicationRepository;
  doseLogs: DoseLogRepository;
  appointments: AppointmentRepository;
  stockEvents: StockEventRepository;
}

/**
 * Explicit, never automatic, actions for filling storage with the fictional demo data
 * (src/services/demo). Reading or writing ordinary data never loads or resets anything.
 */
export interface DemoDataControls {
  /** Fills EMPTY storage with demo data. Rejects with `demo-data-not-empty` if anything is stored. */
  loadDemoData(): Promise<void>;
  /**
   * Replaces everything with demo data. The previous contents, even if corrupted, are first copied
   * to a backup (one slot: the most recent previous state). If the backup cannot be written,
   * nothing is changed.
   */
  resetDemoData(): Promise<void>;
}

/** Everything the application needs from the outside world, supplied once at the top (see ServicesProvider). */
export interface AppServices {
  clock: Clock;
  /** IANA time zone used to decide what "today" is (PROJECT_SPEC DEC-10). */
  timeZone: string;
  createId: () => Id;
  repositories: Repositories;
  demoData: DemoDataControls;
  /** The start-up storage migration (PROJECT_SPEC §10.5): its latest result, and a way to run it again. */
  storageMigration: StorageMigration;
  /**
   * Announces every successful write made through `repositories`, so that something outside the screens (the phone's
   * reminders) can follow the data. The repositories above already announce on it.
   */
  changes: ChangeBus;
}
