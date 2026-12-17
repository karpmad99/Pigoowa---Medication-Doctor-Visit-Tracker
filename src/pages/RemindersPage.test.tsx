import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ServicesProvider } from '@/app/ServicesProvider';
import { routes } from '@/app/routes';
import { ReminderServicesContext } from '@/features/reminders/context';
import { createFakeReminderServices, createFakeScheduler } from '@/test/fakeReminders';
import { createTestServices } from '@/test/services';

function renderPage(options: { supported?: boolean } = {}) {
  const scheduler = createFakeScheduler({ supported: options.supported ?? true });
  const reminders = createFakeReminderServices(scheduler);
  const router = createMemoryRouter(routes, { initialEntries: ['/reminders'] });
  render(
    <ReminderServicesContext value={reminders}>
      <ServicesProvider services={createTestServices()}>
        <RouterProvider router={router} />
      </ServicesProvider>
    </ReminderServicesContext>,
  );
  return { scheduler, reminders };
}

describe('RemindersPage', () => {
  it('says reminders belong to the Android app when the browser cannot raise them', async () => {
    renderPage({ supported: false });
    expect(
      await screen.findByRole('heading', { name: 'Dostępne w aplikacji na Androida' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    // And the menu does not offer it.
    expect(
      within(screen.getByRole('navigation', { name: 'Główna nawigacja' })).queryByRole('link', {
        name: 'Alarmy',
      }),
    ).toBeNull();
  });

  it('offers the page in the menu where reminders work', async () => {
    renderPage();
    const nav = await screen.findByRole('navigation', { name: 'Główna nawigacja' });
    expect(within(nav).getByRole('link', { name: 'Alarmy' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('shows the state, and saves a changed switch', async () => {
    const user = userEvent.setup();
    const { reminders } = renderPage();
    expect(
      await screen.findByText('Telefon pozwala aplikacji pokazywać powiadomienia.'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: 'Przypominaj o wizytach' }));

    expect(reminders.settings.get().appointments).toBe(false);
    expect(screen.getByRole('checkbox', { name: 'Godzinę przed wizytą' })).toBeDisabled();
  });

  it('saves the repeat interval and the number of repeats', async () => {
    const user = userEvent.setup();
    const { reminders } = renderPage();
    await user.selectOptions(await screen.findByLabelText(/Powtarzaj, dopóki/), 'Co 30 min');
    await user.selectOptions(screen.getByLabelText('Ile razy powtórzyć'), '5');
    expect(reminders.settings.get()).toMatchObject({ repeatMinutes: 30, repeatCount: 5 });
  });

  it('disables the number of repeats when repeating is off', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.selectOptions(await screen.findByLabelText(/Powtarzaj, dopóki/), 'Nie powtarzaj');
    expect(screen.getByLabelText('Ile razy powtórzyć')).toBeDisabled();
  });

  it('switching everything off disables the other choices', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(await screen.findByRole('checkbox', { name: 'Przypomnienia włączone' }));
    expect(screen.getByRole('checkbox', { name: /^Przypominaj o dawkach/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Wyślij próbne powiadomienie' })).toBeDisabled();
  });

  it('asks for the permission when the phone has not given it', async () => {
    const user = userEvent.setup();
    const scheduler = createFakeScheduler();
    scheduler.permission = 'denied';
    const reminders = createFakeReminderServices(scheduler);
    const router = createMemoryRouter(routes, { initialEntries: ['/reminders'] });
    render(
      <ReminderServicesContext value={reminders}>
        <ServicesProvider services={createTestServices()}>
          <RouterProvider router={router} />
        </ServicesProvider>
      </ReminderServicesContext>,
    );
    expect(
      await screen.findByText('Powiadomienia są wyłączone dla tej aplikacji.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Wyślij próbne powiadomienie' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Otwórz ustawienia powiadomień' }));
    expect(scheduler.openNotificationSettings).toHaveBeenCalledOnce();

    await user.click(screen.getByRole('button', { name: 'Zezwól na powiadomienia' }));

    expect(scheduler.requestPermission).toHaveBeenCalledOnce();
    expect(
      await screen.findByText('Telefon pozwala aplikacji pokazywać powiadomienia.'),
    ).toBeInTheDocument();
  });

  it('warns that alarms can be late when exact alarms are not allowed, and opens the settings', async () => {
    const user = userEvent.setup();
    const scheduler = createFakeScheduler();
    scheduler.exact = false;
    const reminders = createFakeReminderServices(scheduler);
    render(
      <ReminderServicesContext value={reminders}>
        <ServicesProvider services={createTestServices()}>
          <RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/reminders'] })} />
        </ServicesProvider>
      </ReminderServicesContext>,
    );
    expect(await screen.findByText('Alarmy mogą się spóźniać o kilka minut')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Otwórz ustawienia alarmów' }));
    expect(scheduler.openExactAlarmSettings).toHaveBeenCalledOnce();
  });

  it('sends a test notification and says what to check', async () => {
    const user = userEvent.setup();
    const { scheduler } = renderPage();
    const button = await screen.findByRole('button', { name: 'Wyślij próbne powiadomienie' });
    await waitFor(() => {
      expect(button).toBeEnabled();
    });
    await user.click(button);
    expect(scheduler.sendTest).toHaveBeenCalledOnce();
    expect(await screen.findByRole('status')).toHaveTextContent('Za kilka sekund');
  });

  it('does not promise that reminders always arrive', async () => {
    renderPage();
    expect(await screen.findByText(/niczego nie gwarantuje/)).toBeInTheDocument();
  });
});
