import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ServicesProvider } from '@/app/ServicesProvider';
import { routes } from '@/app/routes';
import { createTestServices } from '@/test/services';

// Inside the Android app the data is the person's own, so the website's demonstration banner does not belong there.
vi.mock('@/platform/nativeApp', () => ({ isNativeApp: () => true }));

describe('AppShell in the Android app', () => {
  it('does not show the demonstration banner', async () => {
    render(
      <ServicesProvider services={createTestServices()}>
        <RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/'] })} />
      </ServicesProvider>,
    );
    expect(await screen.findByRole('heading', { level: 1, name: 'Pulpit' })).toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: 'Informacja o wersji demonstracyjnej' }),
    ).not.toBeInTheDocument();
  });
});
