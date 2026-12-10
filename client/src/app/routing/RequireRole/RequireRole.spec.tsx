import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { RequireRole } from '#app/routing/RequireRole/RequireRole';

const ADMIN_ENTRY = ['/admin'];

const mockUseProfileQuery = vi.hoisted(() =>
  vi.fn<
    () => {
      readonly data: { readonly role: 'Superuser' | 'Member' } | undefined;
      readonly isLoading: boolean;
    }
  >(),
);

vi.mock('#features/user-settings', () => ({
  useProfileQuery: mockUseProfileQuery,
}));

describe('RequireRole', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the outlet when the profile has the required role', () => {
    mockUseProfileQuery.mockReturnValue({
      data: { role: 'Superuser' },
      isLoading: false,
    });

    render(
      <MemoryRouter initialEntries={ADMIN_ENTRY}>
        <Routes>
          <Route element={<RequireRole role="Superuser" />}>
            <Route path="/admin" element={<h1>admin content</h1>} />
          </Route>
          <Route path="/dashboard" element={<h1>dashboard</h1>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: 'admin content' }),
    ).toBeInTheDocument();
  });

  it('redirects a profile without the required role', () => {
    mockUseProfileQuery.mockReturnValue({
      data: { role: 'Member' },
      isLoading: false,
    });

    render(
      <MemoryRouter initialEntries={ADMIN_ENTRY}>
        <Routes>
          <Route element={<RequireRole role="Superuser" />}>
            <Route path="/admin" element={<h1>admin content</h1>} />
          </Route>
          <Route path="/dashboard" element={<h1>dashboard</h1>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: 'dashboard' }),
    ).toBeInTheDocument();
  });
});
