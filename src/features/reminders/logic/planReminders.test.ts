import { describe, expect, it } from 'vitest';
import { makeAppointment, makeDoseLog, makeMedication, scheduleTime } from '@/test/fixtures';
import { asLocalDate, asTimestamp } from '@/utils/date';
import { DEFAULT_REMINDER_SETTINGS } from '../settings';
import type { PlannedReminder, ReminderSettings } from '../types';
import { MAX_PLANNED_REMINDERS, planReminders, type PlanInput } from './planReminders';

// 12:00 on 15 October 2026 in Warsaw (summer time, UTC+2).
const NOW = asTimestamp('2026-10-15T10:00:00Z');
const ZONE = 'Europe/Warsaw';

function plan(
  overrides: Omit<Partial<PlanInput>, 'settings'> & { settings?: Partial<ReminderSettings> } = {},
) {
  const { settings, ...rest } = overrides;
  return planReminders({
    medications: [],
    doseLogs: [],
    appointments: [],
    stockEvents: [],
    now: NOW,
    timeZone: ZONE,
    ...rest,
    settings: { ...DEFAULT_REMINDER_SETTINGS, stock: false, appointments: false, ...settings },
  });
}

const keys = (reminders: readonly PlannedReminder[]) => reminders.map((r) => r.key);
const doseOn = (reminders: readonly PlannedReminder[], slot: string) =>
  reminders.filter((r) => r.slotKey === `dose:${slot}`);

describe('planReminders: switches', () => {
  it('plans nothing when reminders are switched off', () => {
    const result = plan({
      medications: [makeMedication()],
      settings: { enabled: false, stock: true, appointments: true },
    });
    expect(result).toEqual([]);
  });

  it('plans only the kinds that are switched on', () => {
    const medications = [makeMedication()];
    expect(plan({ medications, settings: { doses: false } })).toEqual([]);
    expect(plan({ medications }).every((r) => r.kind === 'dose')).toBe(true);
  });
});

describe('planReminders: doses', () => {
  const evening = makeMedication({ scheduleTimes: [scheduleTime('t', '20:00')] });

  it('plans a dose and its repeats at the chosen interval', () => {
    const result = doseOn(plan({ medications: [evening] }), '2026-10-15T20:00');
    expect(result.map((r) => r.at)).toEqual([
      '2026-10-15T18:00:00.000Z',
      '2026-10-15T18:10:00.000Z',
      '2026-10-15T18:20:00.000Z',
      '2026-10-15T18:30:00.000Z',
    ]);
    expect(result[0]).toMatchObject({
      kind: 'dose',
      title: 'Czas na leki (20:00)',
      body: 'Lek A — 1 tabletka.',
      route: '/doses',
    });
    expect(result[1]?.title).toBe('Przypomnienie: leki z godz. 20:00');
    expect(result[1]?.body).toBe('Nadal bez zapisu w aplikacji: Lek A — 1 tabletka.');
  });

  it('does not repeat when repeating is off', () => {
    const result = doseOn(
      plan({ medications: [evening], settings: { repeatMinutes: 0 } }),
      '2026-10-15T20:00',
    );
    expect(result).toHaveLength(1);
  });

  it('honours the number of repeats', () => {
    const result = doseOn(
      plan({ medications: [evening], settings: { repeatMinutes: 5, repeatCount: 1 } }),
      '2026-10-15T20:00',
    );
    expect(result.map((r) => r.at)).toEqual([
      '2026-10-15T18:00:00.000Z',
      '2026-10-15T18:05:00.000Z',
    ]);
  });

  it('gives ONE notification for several medicines at the same time', () => {
    const result = doseOn(
      plan({
        medications: [
          evening,
          makeMedication({
            id: 'med-2',
            name: 'Lek B',
            doseUnit: 'ml',
            scheduleTimes: [scheduleTime('t2', '20:00', 5)],
          }),
        ],
        settings: { repeatMinutes: 0 },
      }),
      '2026-10-15T20:00',
    );
    expect(result).toHaveLength(1);
    expect(result[0]?.body).toBe('Lek A — 1 tabletka; Lek B — 5 ml.');
  });

  it('leaves out doses that already have a record, whatever it says', () => {
    for (const status of ['taken', 'skipped'] as const) {
      const result = plan({
        medications: [evening],
        doseLogs: [makeDoseLog({ status, scheduledTime: evening.scheduleTimes[0]?.timeOfDay })],
      });
      expect(doseOn(result, '2026-10-15T20:00')).toEqual([]);
      // Tomorrow's dose is not affected.
      expect(doseOn(result, '2026-10-16T20:00').length).toBeGreaterThan(0);
    }
  });

  it('names only the doses still without a record when one at the same time is recorded', () => {
    const result = doseOn(
      plan({
        medications: [
          evening,
          makeMedication({
            id: 'med-2',
            name: 'Lek B',
            scheduleTimes: [scheduleTime('t2', '20:00')],
          }),
        ],
        doseLogs: [makeDoseLog({ scheduledTime: evening.scheduleTimes[0]?.timeOfDay })],
        settings: { repeatMinutes: 0 },
      }),
      '2026-10-15T20:00',
    );
    expect(result[0]?.body).toBe('Lek B — 1 tabletka.');
  });

  it('does not run a repeat into the next dose time', () => {
    const result = plan({
      medications: [
        makeMedication({ scheduleTimes: [scheduleTime('a', '20:00'), scheduleTime('b', '20:15')] }),
      ],
    });
    // 20:00 repeats at 20:10 only (20:20 and 20:30 would pass 20:15); 20:15 has its own.
    expect(doseOn(result, '2026-10-15T20:00').map((r) => r.at)).toEqual([
      '2026-10-15T18:00:00.000Z',
      '2026-10-15T18:10:00.000Z',
    ]);
    expect(doseOn(result, '2026-10-15T20:15').length).toBe(4);
  });

  it('keeps the repeats of a dose that has just passed, but not the dose itself', () => {
    const result = plan({
      medications: [makeMedication()],
      now: asTimestamp('2026-10-15T06:03:00Z'), // 08:03
    });
    expect(doseOn(result, '2026-10-15T08:00').map((r) => r.at)).toEqual([
      '2026-10-15T06:10:00.000Z',
      '2026-10-15T06:20:00.000Z',
      '2026-10-15T06:30:00.000Z',
    ]);
  });

  it('silences the repeats of an acknowledged slot but keeps the first reminder and the other slots', () => {
    const result = plan({
      medications: [evening],
      acknowledgedSlots: new Set(['dose:2026-10-15T20:00']),
    });
    expect(doseOn(result, '2026-10-15T20:00')).toHaveLength(1);
    expect(doseOn(result, '2026-10-16T20:00')).toHaveLength(4);
  });

  it('plans seven days and no more', () => {
    const result = plan({ medications: [evening], settings: { repeatMinutes: 0 } });
    expect(keys(result)).toEqual([
      'dose:2026-10-15T20:00#0',
      'dose:2026-10-16T20:00#0',
      'dose:2026-10-17T20:00#0',
      'dose:2026-10-18T20:00#0',
      'dose:2026-10-19T20:00#0',
      'dose:2026-10-20T20:00#0',
      'dose:2026-10-21T20:00#0',
    ]);
  });

  it('plans nothing for a medication that has ended or not started', () => {
    expect(plan({ medications: [makeMedication({ endDate: asLocalDate('2026-10-14') })] })).toEqual(
      [],
    );
    const notStarted = plan({
      medications: [
        makeMedication({
          startDate: asLocalDate('2026-10-18'),
          scheduleEffectiveFrom: asLocalDate('2026-10-18'),
        }),
      ],
      settings: { repeatMinutes: 0 },
    });
    expect(notStarted[0]?.key).toBe('dose:2026-10-18T08:00#0');
  });

  it('skips a time the clock change removes', () => {
    const result = plan({
      medications: [makeMedication({ scheduleTimes: [scheduleTime('t', '02:30')] })],
      now: asTimestamp('2027-03-27T10:00:00Z'),
      settings: { repeatMinutes: 0 },
    });
    expect(keys(result)).not.toContain('dose:2027-03-28T02:30#0');
    expect(keys(result)).toContain('dose:2027-03-29T02:30#0');
  });

  it('shortens a long list of medicines', () => {
    const medications = Array.from({ length: 9 }, (_, index) =>
      makeMedication({
        id: `m${String(index)}`,
        name: `Lek ${String(index)}`,
        scheduleTimes: [scheduleTime(`t${String(index)}`, '20:00')],
      }),
    );
    const body = doseOn(
      plan({ medications, settings: { repeatMinutes: 0 } }),
      '2026-10-15T20:00',
    )[0]?.body;
    expect(body).toContain('Lek 0');
    expect(body).toContain('i jeszcze 3');
    expect(body).not.toContain('Lek 8');
  });

  it('never says a dose was missed or late', () => {
    const texts = plan({ medications: [evening] }).map((r) => `${r.title} ${r.body}`.toLowerCase());
    expect(texts.some((text) => /spóźni|pominię|zapomni|opóźni/.test(text))).toBe(false);
  });
});

describe('planReminders: appointments', () => {
  const settings = { appointments: true, doses: false };
  // 2026-10-20T08:00Z is 10:00 in Warsaw.
  const visit = makeAppointment({ specialty: 'kardiolog', location: 'Przychodnia' });

  it('plans the evening before and one hour before', () => {
    const result = plan({ appointments: [visit], settings });
    expect(result).toEqual([
      {
        key: 'appointment:appt-1:2026-10-20T08:00:00.000Z:evening',
        kind: 'appointment',
        at: '2026-10-19T16:00:00.000Z',
        title: 'Jutro wizyta u lekarza',
        body: '10:00 · dr Nowak (kardiolog) · Przychodnia',
        route: '/appointments',
        slotKey: null,
      },
      expect.objectContaining({
        key: 'appointment:appt-1:2026-10-20T08:00:00.000Z:hour',
        at: '2026-10-20T07:00:00.000Z',
        title: 'Wizyta u lekarza za godzinę',
      }),
    ]);
  });

  it('respects the two switches', () => {
    expect(
      keys(
        plan({ appointments: [visit], settings: { ...settings, appointmentEveningBefore: false } }),
      ),
    ).toEqual([expect.stringMatching(/:hour$/)]);
    expect(
      keys(
        plan({ appointments: [visit], settings: { ...settings, appointmentHourBefore: false } }),
      ),
    ).toEqual([expect.stringMatching(/:evening$/)]);
  });

  it('leaves out visits that are done, cancelled, past or too far away', () => {
    const result = plan({
      appointments: [
        makeAppointment({ id: 'a', status: 'completed' }),
        makeAppointment({ id: 'b', status: 'cancelled' }),
        makeAppointment({ id: 'c', scheduledAt: asTimestamp('2026-10-14T08:00:00Z') }),
        makeAppointment({ id: 'd', scheduledAt: asTimestamp('2027-03-01T08:00:00Z') }),
      ],
      settings,
    });
    expect(result).toEqual([]);
  });

  it('drops the reminder whose moment has already passed', () => {
    const result = plan({
      appointments: [visit],
      settings,
      now: asTimestamp('2026-10-19T17:00:00Z'), // evening before has gone (18:00 local = 16:00Z)
    });
    expect(keys(result)).toEqual([expect.stringMatching(/:hour$/)]);
  });

  it('describes a visit with no details by its time alone', () => {
    const result = plan({
      appointments: [makeAppointment({ doctorName: null })],
      settings,
    });
    expect(result[0]?.body).toBe('10:00');
  });
});

describe('planReminders: stock', () => {
  const settings = { stock: true, doses: false };
  const counted = (quantity: number, overrides = {}) =>
    makeMedication({
      stock: { quantity, unit: 'tabletka', asOf: asTimestamp('2026-10-15T07:00:00Z') },
      ...overrides,
    });

  it('warns on the days the estimate says the stock is low, at the chosen time, once a day', () => {
    // 10 tablets, one a day: 10 days now, so the 7-day rule first applies on the 4th day from today (6 days left).
    const result = plan({ medications: [counted(10)], settings });
    expect(result.map((r) => [r.key, r.at, r.body])).toEqual([
      [
        'stock:2026-10-19',
        '2026-10-19T07:00:00.000Z',
        'Lek A — starczy na około 6 dni. To szacunek, sprawdź opakowania.',
      ],
      [
        'stock:2026-10-20',
        '2026-10-20T07:00:00.000Z',
        'Lek A — starczy na około 5 dni. To szacunek, sprawdź opakowania.',
      ],
      [
        'stock:2026-10-21',
        '2026-10-21T07:00:00.000Z',
        'Lek A — starczy na około 4 dni. To szacunek, sprawdź opakowania.',
      ],
    ]);
    expect(result[0]).toMatchObject({ kind: 'stock', title: 'Kończy się zapas leku', route: '/' });
  });

  it("does not warn today when the day's time has passed, and warns tomorrow", () => {
    const result = plan({ medications: [counted(3)], settings });
    expect(result[0]?.key).toBe('stock:2026-10-16');
  });

  it('says plainly when the stock may be gone', () => {
    const result = plan({ medications: [counted(3)], settings });
    expect(result.at(3)?.body).toContain('Lek A — zapas może być już wyczerpany');
  });

  it('uses the time of day from the settings', () => {
    const result = plan({
      medications: [counted(3)],
      settings: { ...settings, stockTime: '18:00' as ReminderSettings['stockTime'] },
    });
    expect(result[0]?.key).toBe('stock:2026-10-15');
    expect(result[0]?.at).toBe('2026-10-15T16:00:00.000Z');
  });

  it('puts several medicines in one notification, the one running out first', () => {
    const result = plan({
      medications: [counted(5, { id: 'm1', name: 'Zet' }), counted(3, { id: 'm2', name: 'Alfa' })],
      settings,
    });
    expect(result[0]?.title).toBe('Kończą się zapasy leków');
    expect(
      result[0]?.body.startsWith('Alfa — starczy na około 2 dni; Zet — starczy na około 4 dni'),
    ).toBe(true);
  });

  it("applies the person's own threshold, in whole quantities", () => {
    const result = plan({
      medications: [counted(20, { lowStockThreshold: { quantity: 18, unit: 'tabletka' } })],
      settings,
    });
    // 20 now; 18 or fewer from the day after tomorrow on.
    expect(result[0]?.key).toBe('stock:2026-10-17');
  });

  it('says nothing about medicines with no usable estimate, or ended ones', () => {
    const result = plan({
      medications: [
        makeMedication({ id: 'a' }),
        counted(2, {
          id: 'b',
          stock: { quantity: 2, unit: 'ml', asOf: asTimestamp('2026-10-15T07:00:00Z') },
        }),
        counted(2, { id: 'c', endDate: asLocalDate('2026-10-14') }),
      ],
      settings,
    });
    expect(result).toEqual([]);
  });

  it('stops warning after the last day of use', () => {
    const result = plan({
      medications: [counted(3, { endDate: asLocalDate('2026-10-16') })],
      settings,
    });
    expect(keys(result)).toEqual(['stock:2026-10-16']);
  });
});

describe('planReminders: result', () => {
  it('is in time order and never longer than the limit', () => {
    const times = Array.from({ length: 12 }, (_, i) =>
      scheduleTime(`t${String(i)}`, `${String(8 + i).padStart(2, '0')}:00`),
    );
    const result = plan({ medications: [makeMedication({ scheduleTimes: times })] });
    expect(result).toHaveLength(MAX_PLANNED_REMINDERS);
    const sorted = result.toSorted((a, b) => a.at.localeCompare(b.at));
    expect(result.map((r) => r.at)).toEqual(sorted.map((r) => r.at));
  });

  it('has unique keys and does not change its input', () => {
    const medications = [makeMedication()];
    const before = JSON.stringify(medications);
    const result = plan({ medications });
    expect(new Set(keys(result)).size).toBe(result.length);
    expect(JSON.stringify(medications)).toBe(before);
  });

  it('gives the same answer for the same input', () => {
    const input = { medications: [makeMedication()] };
    expect(plan(input)).toEqual(plan(input));
  });
});
