import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AppShell } from '#app/layouts/AppShell/AppShell';

const DASHBOARD_ENTRY = ['/dashboard'];

const mockUseProfileQuery = vi.hoisted(() =>
  vi.fn<
    () => {
      readonly data: { readonly role: 'Superuser' | 'Member' } | undefined;
    }
  >(),
);

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock(
  '#app/layouts/AppShell/MobileSidebarOverlay/MobileSidebarOverlay',
  () => ({
    MobileSidebarOverlay: ({ onClose }: { readonly onClose: () => void }) => (
      <button type="button" onClick={onClose}>
        mobile sidebar
      </button>
    ),
  }),
);

vi.mock('#app/layouts/AppShell/WorkspaceNavigation', () => ({
  WorkspaceNavigation: () => <div>workspace navigation</div>,
}));

vi.mock('#app/layouts/Sidebar', () => ({
  Sidebar: () => <div>sidebar</div>,
}));

vi.mock('#app/layouts/TopBar', () => ({
  TopBar: ({
    title,
    onMenuOpen,
  }: {
    readonly title: string;
    readonly onMenuOpen: () => void;
  }) => (
    <>
      <h1>{title}</h1>
      <button type="button" onClick={onMenuOpen}>
        open menu
      </button>
    </>
  ),
}));

vi.mock('#app/routing/useSwipeBack', () => ({
  useSwipeBack: vi.fn<() => void>(),
}));

vi.mock('#features/user-settings', () => ({
  RestoreOnLoginGuard: () => <div>restore guard</div>,
  useProfileQuery: mockUseProfileQuery,
}));

vi.mock('#shared/ui/Toast', () => ({
  ToastContainer: () => <div>toast container</div>,
}));

describe('AppShell', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseProfileQuery.mockReturnValue({ data: undefined });
  });

  it('renders route metadata and page content and opens the mobile sidebar', () => {
    render(
      <MemoryRouter initialEntries={DASHBOARD_ENTRY}>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<p>dashboard content</p>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: 'titles.dashboard' }),
    ).toBeInTheDocument();
    expect(screen.getByText('dashboard content')).toBeInTheDocument();
    expect(screen.getByText('toast container')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'open menu' }));

    expect(
      screen.getByRole('button', { name: 'mobile sidebar' }),
    ).toBeInTheDocument();
  });
});
