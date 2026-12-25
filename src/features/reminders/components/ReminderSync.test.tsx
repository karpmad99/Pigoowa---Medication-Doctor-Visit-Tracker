import { act, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, Outlet, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ServicesProvider } from '@/app/ServicesProvider';
import { useServices } from '@/hooks/useServices';
import { createFakeReminderServices, createFakeScheduler } from '@/test/fakeReminders';
import { makeDoseLog, makeMedication, scheduleTime } from '@/test/fixtures';
import { createTestServices } from '@/test/services';
import { asLocalDate, asLocalTime } from '@/utils/date';
import { ReminderServicesContext } from '../context';
import { ReminderSync } from './ReminderSync';

// The test clock says 12:00 on 15 October 2026 in Warsaw.
const evening = makeMedication({ scheduleTimes: [scheduleTime('t', '20:00')] });

function Writer() {
  const { repositories } = useServices();
  return (
    <button
      type="button"
      onClick={() => {
        void repositories.doseLogs.upsert(makeDoseLog({ scheduledTime: asLocalTime('20:00') }));
      }}
    >
      zapisz dawkę
    </button>
  );
}

async function renderSync(options: { supported?: boolean; withMedication?: boolean } = {}) {
  const services = createTestServices();
  const scheduler = createFakeScheduler({ supported: options.supported ?? true });
  const reminders = createFakeReminderServices(scheduler);
  // ReminderSync lives in the layout, as in the application: it stays mounted when the page changes.
  const router = createMemoryRouter(
    [
      {
        element: (
          <>
            <ReminderSync />
            <Outlet />
          </>
        ),
        children: [
          { path: '/', element: <Writer /> },
          { path: '/doses', element: <p>strona dawek</p> },
        ],
      },
    ],
    { initialEntries: ['/'] },
  );
  if (options.withMedication === true) await services.repositories.medications.create(evening);
  render(
    <ReminderServicesContext value={reminders}>
      <ServicesProvider services={services}>
        <RouterProvider router={router} />
      </ServicesProvider>
    </ReminderServicesContext>,
  );
  return { services, scheduler, reminders, router };
}

const lastPlan = (scheduler: ReturnType<typeof createFakeScheduler>) =>
  scheduler.replaceAll.mock.calls.at(-1)?.[0] ?? [];

const keysOf = (scheduler: ReturnType<typeof createFakeScheduler>) =>
  lastPlan(scheduler).map((reminder) => reminder.key);

const DOSE = { medicationId: 'med-1', date: '2026-10-15', time: '20:00' } as never;

describe('ReminderSync: the buttons of a dose notification', () => {
  it('"Przyjęto" records the dose as taken, drops its reminders and opens the doses', async () => {
    const { services, scheduler } = await renderSync({ withMedication: true });
    await waitFor(() => {
      expect(keysOf(scheduler)).toContain('dose:2026-10-15T20:00:med-1#0');
    });

    act(() => {
      scheduler.open({
        route: '/doses',
        slotKey: 'dose:2026-10-15T20:00:med-1',
        action: 'taken',
        dose: DOSE,
      });
    });

    expect(await screen.findByText('strona dawek')).toBeInTheDocument();
    const logs = await services.repositories.doseLogs.listByDateRange(
      asLocalDate('2026-10-15'),
      asLocalDate('2026-10-15'),
    );
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({ status: 'taken', medicationId: 'med-1' });
    expect(scheduler.cancelSlot).toHaveBeenCalledWith('dose:2026-10-15T20:00:med-1');
    await waitFor(() => {
      expect(keysOf(scheduler)).not.toContain('dose:2026-10-15T20:00:med-1#0');
    });
  });

  it('"Drzemka" puts the series off by the chosen time and records nothing', async () => {
    const { services, scheduler, reminders } = await renderSync({ withMedication: true });
    await waitFor(() => {
      expect(keysOf(scheduler)).toContain('dose:2026-10-15T20:00:med-1#0');
    });
    act(() => {
      reminders.settings.update({ snoozeMinutes: 60 });
    });

    act(() => {
      scheduler.open({
        route: '/doses',
        slotKey: 'dose:2026-10-15T20:00:med-1',
        action: 'snooze',
        dose: DOSE,
      });
    });

    // 12:00 in Warsaw is 10:00Z; an hour later the series starts again.
    expect(reminders.snoozed.get().get('dose:2026-10-15T20:00:med-1')).toBe(
      '2026-10-15T11:00:00.000Z',
    );
    expect(scheduler.cancelSlot).toHaveBeenCalledWith('dose:2026-10-15T20:00:med-1');
    expect(
      await services.repositories.doseLogs.listByDateRange(
        asLocalDate('2026-10-15'),
        asLocalDate('2026-10-15'),
      ),
    ).toHaveLength(0);
  });
});

describe('ReminderSync', () => {
  it('does nothing where reminders are not supported', async () => {
    const { scheduler } = await renderSync({ supported: false });
    await act(() => Promise.resolve());
    expect(scheduler.replaceAll).not.toHaveBeenCalled();
    expect(scheduler.checkPermission).not.toHaveBeenCalled();
  });

  it('schedules the reminders when the application opens', async () => {
    const { scheduler } = await renderSync({ withMedication: true });
    await waitFor(() => {
      expect(keysOf(scheduler)).toContain('dose:2026-10-15T20:00:med-1#0');
    });
  });

  it('renews the plan after a write, so a recorded dose loses its reminders', async () => {
    const { scheduler } = await renderSync({ withMedication: true });
    await waitFor(() => {
      expect(keysOf(scheduler)).toContain('dose:2026-10-15T20:00:med-1#0');
    });

    // The write goes through the services the components use, so it is announced.
    await act(async () => {
      screen.getByRole('button', { name: 'zapisz dawkę' }).click();
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(keysOf(scheduler)).not.toContain('dose:2026-10-15T20:00:med-1#0');
    });
  });

  it('renews the plan when the application comes back to the front', async () => {
    const { scheduler } = await renderSync();
    await waitFor(() => {
      expect(scheduler.replaceAll).toHaveBeenCalledTimes(1);
    });
    document.dispatchEvent(new Event('visibilitychange'));
    await waitFor(() => {
      expect(scheduler.replaceAll).toHaveBeenCalledTimes(2);
    });
  });

  it('"Za 30 min" always puts the series off by half an hour, whatever the "Drzemka" setting is', async () => {
    const { scheduler, reminders } = await renderSync({ withMedication: true });
    await waitFor(() => {
      expect(keysOf(scheduler)).toContain('dose:2026-10-15T20:00:med-1#0');
    });
    act(() => {
      reminders.settings.update({ snoozeMinutes: 10 });
    });

    act(() => {
      scheduler.open({
        route: '/doses',
        slotKey: 'dose:2026-10-15T20:00:med-1',
        action: 'snooze30',
        dose: DOSE,
      });
    });

    expect(reminders.snoozed.get().get('dose:2026-10-15T20:00:med-1')).toBe(
      '2026-10-15T10:30:00.000Z',
    );
    expect(scheduler.cancelSlot).toHaveBeenCalledWith('dose:2026-10-15T20:00:med-1');
  });

  it('opens the page of a tapped reminder and leaves its repeats going', async () => {
    const { scheduler, router } = await renderSync();
    await waitFor(() => {
      expect(scheduler.replaceAll).toHaveBeenCalled();
    });

    act(() => {
      scheduler.open({
        route: '/doses',
        slotKey: 'dose:2026-10-15T20:00:med-1',
        action: 'open',
        dose: null,
      });
    });

    expect(await screen.findByText('strona dawek')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/doses');
    // Opening is not an answer: nothing is cancelled, so the reminder comes back in 10 minutes.
    expect(scheduler.cancelSlot).not.toHaveBeenCalled();
  });

  it('does not disturb the screen when scheduling fails', async () => {
    const services = createTestServices();
    await services.repositories.medications.create(evening);
    const scheduler = createFakeScheduler();
    scheduler.replaceAll.mockRejectedValue(new Error('phone said no'));
    const reminders = createFakeReminderServices(scheduler);
    const router = createMemoryRouter([
      {
        path: '/',
        element: (
          <>
            <ReminderSync />
            <p>ekran</p>
          </>
        ),
      },
    ]);
    render(
      <ReminderServicesContext value={reminders}>
        <ServicesProvider services={services}>
          <RouterProvider router={router} />
        </ServicesProvider>
      </ReminderServicesContext>,
    );

    await waitFor(() => {
      expect(scheduler.replaceAll).toHaveBeenCalled();
    });
    expect(screen.getByText('ekran')).toBeInTheDocument();
  });
});
