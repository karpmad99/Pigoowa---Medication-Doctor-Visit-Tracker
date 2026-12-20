import type { Appointment } from '@/features/appointments/types';
import { generateScheduledDoses } from '@/features/doses/logic/scheduledDoses';
import type { DoseLog, ScheduledDose } from '@/features/doses/types';
import { normalizeScheduleTimes } from '@/features/medications/logic/schedule';
import { estimateStock, isLowStock } from '@/features/medications/logic/stock';
import { formatAmount } from '@/features/medications/logic/unitForms';
import type { Medication } from '@/features/medications/types';
import type { StockEvent } from '@/features/stock/types';
import type { LocalDate, LocalTime, Timestamp } from '@/types/primitives';
import {
  addDays,
  asLocalTime,
  compareTimestamps,
  timestampFromMs,
  timestampToMs,
} from '@/utils/date';
import { pluralize } from '@/utils/format';
import { fromThousandths, toThousandths } from '@/utils/quantity';
import { getLocalDateInZone, getLocalTimeInZone, localDateTimeToTimestamp } from '@/utils/timeZone';
import type { PlannedReminder, ReminderSettings } from '../types';

/** How many days ahead the doses and the stock are planned. The plan is renewed whenever the application opens. */
export const PLAN_DAYS = 7;
/** Visits are planned this far ahead (two reminders each, so the cost is small). */
export const APPOINTMENT_PLAN_DAYS = 60;
/** The most notifications handed to the phone (Android allows far more, but a runaway plan helps nobody). */
export const MAX_PLANNED_REMINDERS = 400;
/**
 * Repeats of a dose reminder are planned only for doses due within this many hours (the plan is renewed whenever the
 * application opens or a button of a notification is used); later doses get their first reminder only.
 */
export const REPEAT_PLAN_HOURS = 24;

const MS_PER_MINUTE = 60_000;
const EVENING_BEFORE = asLocalTime('18:00');

export interface PlanInput {
  medications: readonly Medication[];
  /** All the intake records (the stock estimate needs the ones since the stock was counted). */
  doseLogs: readonly DoseLog[];
  appointments: readonly Appointment[];
  stockEvents: readonly StockEvent[];
  settings: ReminderSettings;
  /** Dose slots (`slotKey`) whose reminder the person has already opened: their repeats are not planned. */
  acknowledgedSlots?: ReadonlySet<string>;
  /** Dose slots put off with "Drzemka" (`slotKey`) and the moment their reminders start again. */
  snoozedSlots?: ReadonlyMap<string, Timestamp>;
  now: Timestamp;
  timeZone: string;
}

/**
 * What the phone should be told to show, from the data and the settings. Pure: it reads no clock and no
 * storage, and the answer is the same for the same input. Rules:
 *
 * - Doses: one notification for each dose (each medication at each time), so the person sees which medicine is
 *   due, only for doses that have no record. Unanswered, it repeats every `repeatMinutes`, `repeatCount` times,
 *   but never past the next dose time of that day, and not once the person has opened the reminder
 *   (`acknowledgedSlots`). It says only what is recorded, never that a dose was "missed" or "late" (DEC-50).
 * - Visits: for those still `scheduled` and in the future, optionally at 18:00 the evening before and one
 *   hour before.
 * - Stock: one notification a day, at `stockTime`, for the next days on which the estimate says the stock is
 *   low (the same rule as the screens, `isLowStock`), assuming the planned doses are taken. Whether stock
 *   is "low" comes from an estimate, so the text says "około".
 *
 * Only moments after `now` are planned. The result is ordered by time and capped.
 */
export function planReminders(input: PlanInput): PlannedReminder[] {
  const { settings } = input;
  if (!settings.enabled) return [];
  const planned: PlannedReminder[] = [];
  if (settings.doses) planned.push(...planDoseReminders(input));
  if (settings.appointments) planned.push(...planAppointmentReminders(input));
  if (settings.stock) planned.push(...planStockReminders(input));
  return capByImportance(planned).toSorted(
    (a, b) => compareTimestamps(a.at, b.at) || compareKeys(a.key, b.key),
  );
}

/**
 * Past the cap, the repeats go first (the latest ones first): a reminder that has no other, whether a dose, a visit
 * or a stock warning, is never dropped for the sake of a repeat.
 */
function capByImportance(planned: readonly PlannedReminder[]): PlannedReminder[] {
  if (planned.length <= MAX_PLANNED_REMINDERS) return [...planned];
  const isRepeat = (reminder: PlannedReminder) => /#[1-9]\d*$/.test(reminder.key);
  const byTime = (a: PlannedReminder, b: PlannedReminder) =>
    compareTimestamps(a.at, b.at) || compareKeys(a.key, b.key);
  const first = planned.filter((reminder) => !isRepeat(reminder)).toSorted(byTime);
  const repeats = planned.filter(isRepeat).toSorted(byTime);
  return [...first, ...repeats].slice(0, MAX_PLANNED_REMINDERS);
}

function compareKeys(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function isAfter(instant: Timestamp, now: Timestamp): boolean {
  return compareTimestamps(instant, now) > 0;
}

function plus(instant: Timestamp, minutes: number): Timestamp {
  return timestampFromMs(timestampToMs(instant) + minutes * MS_PER_MINUTE);
}

// ---- doses ------------------------------------------------------------------------------------------------

function planDoseReminders(input: PlanInput): PlannedReminder[] {
  const { medications, doseLogs, settings, now, timeZone, acknowledgedSlots, snoozedSlots } = input;
  const repeatUntil = plus(now, REPEAT_PLAN_HOURS * 60);
  const today = getLocalDateInZone(now, timeZone);
  const result: PlannedReminder[] = [];
  const repeatOffsets =
    settings.repeatMinutes === 0
      ? [0]
      : [
          0,
          ...Array.from(
            { length: settings.repeatCount },
            (_, i) => (i + 1) * settings.repeatMinutes,
          ),
        ];

  for (let day = 0; day < PLAN_DAYS; day += 1) {
    const date = addDays(today, day);
    const { doses } = generateScheduledDoses({ medications, doseLogs, date });
    const slots = groupByTime(doses.filter((dose) => dose.status === 'unrecorded'));
    const starts = slots.map(({ time }) => {
      const converted = localDateTimeToTimestamp(date, time, timeZone);
      return converted.ok ? converted.timestamp : null;
    });

    slots.forEach((slot, index) => {
      const scheduledStart = starts[index];
      if (scheduledStart === null || scheduledStart === undefined) return; // a time the clock change skipped
      const nextStart = starts.slice(index + 1).find((value) => value !== null) ?? null;
      for (const dose of slot.doses) {
        const slotKey = `dose:${date}T${slot.time}:${dose.medicationId}`;
        // "Drzemka" moves the whole series: it starts again at the chosen moment.
        const start = snoozedSlots?.get(slotKey) ?? scheduledStart;
        repeatOffsets.forEach((offset, repeat) => {
          const at = plus(start, offset);
          if (!isAfter(at, now)) return;
          // Far ahead only the first reminder is planned; the repeats come with the next renewal.
          if (offset > 0 && isAfter(start, repeatUntil)) return;
          // A repeat never runs into the next dose time: that one has its own notification.
          if (offset > 0 && nextStart !== null && compareTimestamps(at, nextStart) >= 0) return;
          // Opening the reminder is the answer to it: the rest of its repeats stay quiet.
          if (offset > 0 && acknowledgedSlots?.has(slotKey) === true) return;
          result.push({
            key: `${slotKey}#${String(repeat)}`,
            kind: 'dose',
            at,
            title:
              repeat === 0
                ? `Czas na lek: ${dose.medicationName}`
                : `Przypomnienie: ${dose.medicationName}`,
            body: doseBody(dose, repeat > 0),
            route: '/doses',
            slotKey,
            dose: { medicationId: dose.medicationId, date, time: slot.time },
          });
        });
      }
    });
  }
  return result;
}

interface DoseSlot {
  time: LocalTime;
  doses: ScheduledDose[];
}

function groupByTime(doses: readonly ScheduledDose[]): DoseSlot[] {
  const slots: DoseSlot[] = [];
  for (const dose of doses) {
    const last = slots.at(-1);
    if (last?.time === dose.time) last.doses.push(dose);
    else slots.push({ time: dose.time, doses: [dose] });
  }
  return slots;
}

function doseBody(dose: ScheduledDose, repeated: boolean): string {
  const text = `${formatAmount(dose.doseAmount, dose.doseUnit)}, godz. ${dose.time}`;
  return repeated ? `Nadal bez zapisu w aplikacji: ${text}.` : `${text}.`;
}

// ---- visits -----------------------------------------------------------------------------------------------

function planAppointmentReminders(input: PlanInput): PlannedReminder[] {
  const { appointments, settings, now, timeZone } = input;
  const limit = plus(now, APPOINTMENT_PLAN_DAYS * 24 * 60);
  const result: PlannedReminder[] = [];

  for (const appointment of appointments) {
    if (appointment.status !== 'scheduled') continue;
    if (!isAfter(appointment.scheduledAt, now)) continue;
    if (isAfter(appointment.scheduledAt, limit)) continue;
    const visitDate = getLocalDateInZone(appointment.scheduledAt, timeZone);
    const visitTime = getLocalTimeInZone(appointment.scheduledAt, timeZone);
    const description = appointmentDescription(appointment, visitTime);
    const base = `appointment:${appointment.id}:${appointment.scheduledAt}`;

    if (settings.appointmentEveningBefore) {
      const converted = localDateTimeToTimestamp(addDays(visitDate, -1), EVENING_BEFORE, timeZone);
      if (converted.ok && isAfter(converted.timestamp, now)) {
        result.push({
          key: `${base}:evening`,
          kind: 'appointment',
          at: converted.timestamp,
          title: 'Jutro wizyta u lekarza',
          body: description,
          route: '/appointments',
          slotKey: null,
          dose: null,
        });
      }
    }
    if (settings.appointmentHourBefore) {
      const at = plus(appointment.scheduledAt, -60);
      if (isAfter(at, now)) {
        result.push({
          key: `${base}:hour`,
          kind: 'appointment',
          at,
          title: 'Wizyta u lekarza za godzinę',
          body: description,
          route: '/appointments',
          slotKey: null,
          dose: null,
        });
      }
    }
  }
  return result;
}

function appointmentDescription(appointment: Appointment, time: LocalTime): string {
  const doctor = [
    appointment.doctorName,
    appointment.specialty ? `(${appointment.specialty})` : null,
  ]
    .filter((part): part is string => part !== null && part !== '')
    .join(' ');
  return [time, doctor, appointment.location]
    .filter((part) => part !== null && part !== '')
    .join(' · ');
}

// ---- stock ------------------------------------------------------------------------------------------------

interface LowStockLine {
  name: string;
  daysRemaining: number;
}

function planStockReminders(input: PlanInput): PlannedReminder[] {
  const { medications, doseLogs, stockEvents, settings, now, timeZone } = input;
  const today = getLocalDateInZone(now, timeZone);
  const result: PlannedReminder[] = [];

  const candidates = medications.flatMap((medication) => {
    const estimate = estimateStock({ medication, doseLogs, stockEvents, today });
    if (!estimate.available) return [];
    const dailyUse = normalizeScheduleTimes(medication.scheduleTimes).reduce(
      (total, entry) => total + toThousandths(entry.doseAmount),
      0,
    );
    return dailyUse > 0 ? [{ medication, estimate, dailyUse }] : [];
  });

  for (let day = 0; day < PLAN_DAYS; day += 1) {
    const date: LocalDate = addDays(today, day);
    const converted = localDateTimeToTimestamp(date, settings.stockTime, timeZone);
    if (!converted.ok || !isAfter(converted.timestamp, now)) continue;

    const lines: LowStockLine[] = [];
    for (const { medication, estimate, dailyUse } of candidates) {
      if (medication.endDate !== null && medication.endDate < date) continue;
      // The same estimate, a few days on, if the planned doses are taken.
      const remaining = Math.max(0, toThousandths(estimate.remaining) - day * dailyUse);
      const projected = {
        available: true as const,
        remaining: fromThousandths(remaining),
        unit: estimate.unit,
        daysRemaining: Math.floor(remaining / dailyUse),
      };
      if (isLowStock(projected, medication.lowStockThreshold)) {
        lines.push({ name: medication.name, daysRemaining: projected.daysRemaining });
      }
    }
    if (lines.length === 0) continue;
    lines.sort((a, b) => a.daysRemaining - b.daysRemaining || a.name.localeCompare(b.name, 'pl'));
    result.push({
      key: `stock:${date}`,
      kind: 'stock',
      at: converted.timestamp,
      title: lines.length === 1 ? 'Kończy się zapas leku' : 'Kończą się zapasy leków',
      body: `${lines.map(stockLine).join('; ')}. To szacunek, sprawdź opakowania.`,
      route: '/',
      slotKey: null,
      dose: null,
    });
  }
  return result;
}

function stockLine({ name, daysRemaining }: LowStockLine): string {
  if (daysRemaining <= 0) return `${name} — zapas może być już wyczerpany`;
  const days = pluralize(daysRemaining, { one: 'dzień', few: 'dni', many: 'dni' });
  return `${name} — starczy na około ${String(daysRemaining)} ${days}`;
}
