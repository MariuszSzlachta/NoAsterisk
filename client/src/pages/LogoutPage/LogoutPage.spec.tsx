import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { LogoutPage } from '#pages/LogoutPage';

describe('LogoutPage', () => {
  it('shows completion after logout and links back to login', async () => {
    const router = createMemoryRouter(
      [
        {
          path: '/logout',
          loader: () => 'done',
          Component: LogoutPage,
        },
      ],
      { initialEntries: ['/logout'] },
    );
    render(<RouterProvider router={router} />);

    expect(
      await screen.findByText('Wylogowano z tej przeglądarki.'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Przejdź do logowania' }),
    ).toHaveAttribute('href', '/login');
  });
});
