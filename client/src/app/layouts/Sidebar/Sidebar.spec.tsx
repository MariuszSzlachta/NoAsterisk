import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Sidebar } from '#app/layouts/Sidebar/Sidebar';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#app/layouts/Sidebar/UserSection/UserSection', () => ({
  UserSection: () => <div>user section</div>,
}));

describe('Sidebar', () => {
  it('shows user navigation and forwards mobile link selection', () => {
    const onNavigate = vi.fn<() => void>();

    render(
      <MemoryRouter>
        <Sidebar mobile isAdminArea={false} onNavigate={onNavigate} />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('navigation', { name: 'nav.overview' }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'nav.transactions' }));

    expect(onNavigate).toHaveBeenCalledOnce();
    expect(
      screen.queryByRole('link', { name: 'admin.pageTitle' }),
    ).not.toBeInTheDocument();
  });

  it('shows only admin navigation in the admin area', () => {
    render(
      <MemoryRouter>
        <Sidebar isAdminArea />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('link', { name: 'admin.pageTitle' }),
    ).toHaveAttribute('href', '/admin');
    expect(
      screen.queryByRole('link', { name: 'nav.transactions' }),
    ).not.toBeInTheDocument();
  });
});
