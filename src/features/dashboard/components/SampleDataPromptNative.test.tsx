import { render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ServicesProvider } from '@/app/ServicesProvider';
import { routes } from '@/app/routes';
import { createTestServices } from '@/test/services';

// Inside the Android app the data is the person's own: the sample data is never offered there.
vi.mock('@/platform/nativeApp', () => ({ isNativeApp: () => true }));

describe('the offer to load sample data in the Android app', () => {
  it('is never shown, even when nothing is stored', async () => {
    render(
      <ServicesProvider services={createTestServices()}>
        <RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/'] })} />
      </ServicesProvider>,
    );
    expect(await screen.findByRole('heading', { level: 1, name: 'Pulpit' })).toBeVisible();
    await waitFor(() => {
      expect(screen.queryByText('Wczytywanie wizyt…')).not.toBeInTheDocument();
    });
    expect(
      screen.queryByRole('heading', { name: 'Chcesz zobaczyć aplikację w użyciu?' }),
    ).not.toBeInTheDocument();
  });
});
