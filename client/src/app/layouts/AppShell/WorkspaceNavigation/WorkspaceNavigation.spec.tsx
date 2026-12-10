import { MemoryRouter } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { WorkspaceNavigation } from '#app/layouts/AppShell/WorkspaceNavigation/WorkspaceNavigation';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('WorkspaceNavigation', () => {
  it('marks the workspace link current outside the admin area', () => {
    render(
      <MemoryRouter>
        <WorkspaceNavigation isAdminArea={false} />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('navigation', { name: 'workspaceNavigation.label' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'workspaceNavigation.user' }),
    ).toHaveAttribute('aria-current', 'location');
    expect(
      screen.getByRole('link', { name: 'workspaceNavigation.admin' }),
    ).not.toHaveAttribute('aria-current');
  });

  it('marks the admin link current in the admin area', () => {
    render(
      <MemoryRouter>
        <WorkspaceNavigation isAdminArea />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('link', { name: 'workspaceNavigation.admin' }),
    ).toHaveAttribute('aria-current', 'location');
    expect(
      screen.getByRole('link', { name: 'workspaceNavigation.user' }),
    ).not.toHaveAttribute('aria-current');
  });
});
