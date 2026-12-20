import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ServicesProvider } from '@/app/ServicesProvider';
import { routes } from '@/app/routes';
import { createTestServices } from '@/test/services';

function renderAt(path: string) {
  render(
    <ServicesProvider services={createTestServices()}>
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />
    </ServicesProvider>,
  );
}

describe('PrivacyPage', () => {
  it('is the privacy policy at /prywatnosc, saying the data stays on the phone', async () => {
    renderAt('/prywatnosc');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Prywatność i dane' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/nie wysyła tych danych na żaden serwer/)).toBeInTheDocument();
  });

  it('is linked from the footer of every page', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await user.click(await screen.findByRole('link', { name: 'Prywatność i dane' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Prywatność i dane' }),
    ).toBeInTheDocument();
  });
});
