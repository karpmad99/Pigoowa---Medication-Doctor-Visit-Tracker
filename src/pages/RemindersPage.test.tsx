import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ServicesProvider } from '@/app/ServicesProvider';
import { routes } from '@/app/routes';
import { ReminderServicesContext } from '@/features/reminders/context';
import { createFakeReminderServices, createFakeScheduler } from '@/test/fakeReminders';
import { createTestServices } from '@/test/services';

function renderPage(
  options: { supported?: boolean; permission?: 'granted' | 'denied'; exact?: boolean } = {},
) {
  const scheduler = createFakeScheduler({ supported: options.supported ?? true });
  scheduler.permission = options.permission ?? 'granted';
  scheduler.exact = options.exact ?? true;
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
      await screen.findByRole('checkbox', { name: 'Przypominaj o wizytach' }),
    ).toBeInTheDocument();
    // Everything is allowed: nothing asks for anything.
    expect(screen.queryByRole('button', { name: 'Włącz powiadomienia' })).not.toBeInTheDocument();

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

  it('has one button that asks the phone for notifications when they are off', async () => {
    const user = userEvent.setup();
    const { scheduler } = renderPage({ permission: 'denied' });
    const button = await screen.findByRole('button', { name: 'Włącz powiadomienia' });
    expect(
      screen.queryByRole('button', { name: /ustawienia powiadomień/i }),
    ).not.toBeInTheDocument();

    await user.click(button);

    expect(scheduler.requestPermission).toHaveBeenCalledOnce();
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Włącz powiadomienia' })).not.toBeInTheDocument();
    });
  });

  it('has one button for exact alarms when the phone has not allowed them', async () => {
    const user = userEvent.setup();
    const { scheduler } = renderPage({ exact: false });
    await user.click(await screen.findByRole('button', { name: 'Włącz dokładne alarmy' }));
    expect(scheduler.openExactAlarmSettings).toHaveBeenCalledOnce();
  });

  it('saves the sound and sets the alarm volume', async () => {
    const user = userEvent.setup();
    const { scheduler, reminders } = renderPage();
    const slider = await screen.findByRole('slider', { name: /Głośność alarmu/ });
    fireEvent.change(slider, { target: { value: '6' } });
    expect(scheduler.setAlarmVolume).toHaveBeenCalledWith(6);

    await user.click(screen.getByRole('button', { name: 'Posłuchaj' }));
    expect(scheduler.previewAlarm).toHaveBeenCalledOnce();

    await user.click(screen.getByRole('radio', { name: /Zwykłe powiadomienie/ }));
    expect(reminders.settings.get().sound).toBe('normal');
    expect(screen.queryByRole('slider')).not.toBeInTheDocument();
  });

  it('sends a test notification and says what to check', async () => {
    const user = userEvent.setup();
    const { scheduler } = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Wyślij próbne powiadomienie' }));
    expect(scheduler.sendTest).toHaveBeenCalledWith('alarm');
    expect(await screen.findByRole('status')).toHaveTextContent('Za kilka sekund');
  });

  it('has no instructions for the person to follow', async () => {
    renderPage();
    await screen.findByRole('checkbox', { name: 'Przypominaj o wizytach' });
    expect(screen.queryByText('Dobrze wiedzieć')).not.toBeInTheDocument();
  });
});
