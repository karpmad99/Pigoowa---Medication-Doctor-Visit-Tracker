import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ServicesProvider } from '@/app/ServicesProvider';
import { routes } from '@/app/routes';
import { makeMedication } from '@/test/fixtures';
import { createTestServices } from '@/test/services';

function renderDashboard(services = createTestServices()) {
  render(
    <ServicesProvider services={services}>
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/'] })} />
    </ServicesProvider>,
  );
  return services;
}

const OFFER = 'Chcesz zobaczyć aplikację w użyciu?';

describe('the offer to load sample data (website demonstration)', () => {
  it('is shown while nothing is stored, and loading fills the dashboard and removes the offer', async () => {
    const user = userEvent.setup();
    const services = renderDashboard();

    expect(await screen.findByRole('heading', { level: 2, name: OFFER })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Wczytaj przykładowe dane' }));

    await waitFor(() => {
      expect(screen.queryByRole('heading', { name: OFFER })).not.toBeInTheDocument();
    });
    expect((await services.repositories.medications.list()).length).toBeGreaterThan(0);
    expect((await services.repositories.appointments.list()).length).toBeGreaterThan(0);
    expect(screen.queryByText('Nie dodano jeszcze żadnego leku')).not.toBeInTheDocument();
  });

  it('is not shown once a medication is stored, so nothing of the visitor’s can be replaced', async () => {
    const services = createTestServices();
    await services.repositories.medications.create(makeMedication({ name: 'Aspiryna' }));
    renderDashboard(services);

    expect(await screen.findByRole('heading', { level: 1, name: 'Pulpit' })).toBeVisible();
    await waitFor(() => {
      expect(screen.queryByText('Wczytywanie wizyt…')).not.toBeInTheDocument();
    });
    expect(screen.queryByRole('heading', { name: OFFER })).not.toBeInTheDocument();
  });
});
