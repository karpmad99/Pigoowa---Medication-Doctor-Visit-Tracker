import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { LocalizedRouter } from '@/app/LocalizedRouter';
import { ServicesProvider } from '@/app/ServicesProvider';
import { routes } from '@/app/routes';
import { makeAppointment, makeDoseLog, makeMedication } from '@/test/fixtures';
import { createTestServices } from '@/test/services';
import { asLocalDate, asTimestamp } from '@/utils/date';
import { formatAmount } from '@/features/medications/logic/unitForms';
import { planReminders } from '@/features/reminders/logic/planReminders';
import { DEFAULT_REMINDER_SETTINGS } from '@/features/reminders/settings';
import { formatLocalDate, formatQuantity, pluralize } from '@/utils/format';
import { setLocale } from './translate';

// The whole application in English: no screen may show a Polish word. The data used here (names of medicines and
// doctors) is ASCII, so any Polish letter on a screen is a text that was left untranslated.
const POLISH_LETTERS = /[ąćęłńóśźż]/i;

async function seededServices() {
  const services = createTestServices();
  const { repositories } = services;
  await repositories.medications.create(
    makeMedication({
      id: 'med-1',
      name: 'Aspirin',
      dosageForm: 'tablet',
      stock: { quantity: 28, unit: 'tabletka', asOf: asTimestamp('2026-10-15T08:00:00Z') },
      lowStockThreshold: { quantity: 10, unit: 'tabletka' },
      notes: 'With food',
    }),
  );
  await repositories.doseLogs.upsert(makeDoseLog());
  await repositories.appointments.create(makeAppointment());
  await repositories.appointments.create(
    makeAppointment({
      id: 'appt-2',
      doctorName: 'Dr Brown',
      scheduledAt: asTimestamp('2026-10-10T08:00:00Z'),
    }),
  );
  return services;
}

async function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <ServicesProvider services={await seededServices()}>
      <LocalizedRouter router={router} />
    </ServicesProvider>,
  );
  return router;
}

afterEach(() => {
  setLocale('pl');
  window.localStorage.removeItem('pigoowa.language');
});

const SCREENS = [
  '/',
  '/doses',
  '/doses/history',
  '/medications',
  '/medications/new',
  '/medications/med-1',
  '/medications/med-1/edit',
  '/appointments',
  '/appointments?tab=past',
  '/appointments/new',
  '/appointments/appt-1/edit',
  '/reminders',
  '/prywatnosc',
  '/no-such-page',
];

describe('the application in English', () => {
  it.each(SCREENS)('shows no Polish text on %s', async (path) => {
    setLocale('en');
    await renderAt(path);
    await waitFor(() => {
      expect(screen.queryByText(/Loading|Calculating/)).not.toBeInTheDocument();
    });

    expect(document.body.textContent).not.toMatch(POLISH_LETTERS);
    expect(document.documentElement.lang).toBe('en');
  });

  it('names the pages in English', async () => {
    setLocale('en');
    await renderAt('/medications');

    expect(await screen.findByRole('heading', { name: 'Medicines' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Doses' })).toBeInTheDocument();
  });

  it('switches the language from the footer and remembers the choice', async () => {
    const user = userEvent.setup();
    await renderAt('/doses');
    expect(await screen.findByRole('heading', { name: 'Dawki' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'English' }));

    expect(await screen.findByRole('heading', { name: 'Doses' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('numbers, dates and units in English', () => {
  it('writes dates, decimals and plurals the English way', () => {
    setLocale('en');
    expect(formatLocalDate(asLocalDate('2026-10-15'))).toBe('Thursday, 15 October 2026');
    expect(formatQuantity(1.5)).toBe('1.5');
    expect(pluralize(1, { one: 'a', few: 'b', many: 'c' })).toBe('a');
    expect(pluralize(2, { one: 'a', few: 'b', many: 'c' })).toBe('c');
  });

  it('names the listed units in English and leaves a unit the person typed alone', () => {
    setLocale('en');
    expect(formatAmount(1, 'tabletka')).toBe('1 tablet');
    expect(formatAmount(2, 'tabletka')).toBe('2 tablets');
    expect(formatAmount(1.5, 'tabletka')).toBe('1.5 tablets');
    expect(formatAmount(5, 'ml')).toBe('5 ml');
    expect(formatAmount(2, 'inhalacja')).toBe('2 inhalacja');
  });
});

describe('the reminders in English', () => {
  it('writes the notifications in English', () => {
    setLocale('en');
    const reminders = planReminders({
      medications: [makeMedication({ name: 'Aspirin' })],
      doseLogs: [],
      appointments: [],
      stockEvents: [],
      now: asTimestamp('2026-10-15T10:00:00Z'),
      timeZone: 'Europe/Warsaw',
      settings: { ...DEFAULT_REMINDER_SETTINGS, stock: false, appointments: false },
    });

    const first = reminders[0];
    expect(first?.title).toBe('Time for your medicine: Aspirin');
    expect(first?.body).toBe('1 tablet, at 08:00.');
    expect(`${first?.title ?? ''}${first?.body ?? ''}`).not.toMatch(POLISH_LETTERS);
  });
});
