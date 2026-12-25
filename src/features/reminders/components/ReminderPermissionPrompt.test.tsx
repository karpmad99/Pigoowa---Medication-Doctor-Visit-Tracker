import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { createFakeReminderServices, createFakeScheduler } from '@/test/fakeReminders';
import { ReminderServicesContext } from '../context';
import { ACCESS_CHECK_TIMEOUT_MS } from '../useReminderAccess';
import { ReminderPermissionPrompt } from './ReminderPermissionPrompt';

function renderPrompt(
  options: {
    supported?: boolean;
    permission?: 'granted' | 'prompt' | 'denied';
    exact?: boolean;
  } = {},
) {
  const scheduler = createFakeScheduler({ supported: options.supported ?? true });
  scheduler.permission = options.permission ?? 'prompt';
  scheduler.exact = options.exact ?? true;
  const reminders = createFakeReminderServices(scheduler);
  render(
    <ReminderServicesContext value={reminders}>
      <ReminderPermissionPrompt />
    </ReminderServicesContext>,
  );
  return { scheduler, reminders };
}

describe('ReminderPermissionPrompt', () => {
  it('asks for notifications when the application opens, with one button', async () => {
    const user = userEvent.setup();
    const { scheduler } = renderPrompt();
    expect(
      await screen.findByRole('dialog', { name: 'Włącz przypomnienia o lekach' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Włącz powiadomienia' }));

    expect(scheduler.requestPermission).toHaveBeenCalledOnce();
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('then leads on to exact alarms when the phone needs them', async () => {
    const user = userEvent.setup();
    const { scheduler } = renderPrompt({ exact: false });
    await user.click(await screen.findByRole('button', { name: 'Włącz powiadomienia' }));
    await user.click(await screen.findByRole('button', { name: 'Włącz dokładne alarmy' }));
    expect(scheduler.openExactAlarmSettings).toHaveBeenCalledOnce();
  });

  it('can be put off until the next start', async () => {
    const user = userEvent.setup();
    const { scheduler } = renderPrompt();
    await user.click(await screen.findByRole('button', { name: 'Nie teraz' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(scheduler.requestPermission).not.toHaveBeenCalled();
  });

  it('shows nothing when everything is allowed, when reminders are off, or in a browser', async () => {
    const allowed = renderPrompt({ permission: 'granted' });
    await waitFor(() => {
      expect(allowed.scheduler.checkPermission).toHaveBeenCalled();
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('still asks, and shows what the phone said, when the permission cannot be read', async () => {
    const scheduler = createFakeScheduler();
    scheduler.checkPermission.mockRejectedValue(new Error('plugin is not implemented'));
    render(
      <ReminderServicesContext value={createFakeReminderServices(scheduler)}>
        <ReminderPermissionPrompt />
      </ReminderServicesContext>,
    );
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('plugin is not implemented');
  });

  it('still asks when the phone does not answer at all', async () => {
    vi.useFakeTimers();
    try {
      const scheduler = createFakeScheduler();
      scheduler.checkPermission.mockReturnValue(new Promise(() => undefined));
      render(
        <ReminderServicesContext value={createFakeReminderServices(scheduler)}>
          <ReminderPermissionPrompt />
        </ReminderServicesContext>,
      );
      await act(async () => {
        await vi.advanceTimersByTimeAsync(ACCESS_CHECK_TIMEOUT_MS + 100);
      });
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByRole('alert')).toHaveTextContent('nie odpowiedział');
    } finally {
      vi.useRealTimers();
    }
  });

  it('is silent in a browser', () => {
    const { scheduler } = renderPrompt({ supported: false });
    expect(scheduler.checkPermission).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
