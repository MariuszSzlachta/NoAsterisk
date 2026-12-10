import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { UsersOverviewPanel } from '#features/admin/ui/UsersOverviewPanel/UsersOverviewPanel';

const PANEL_STATS = {
  totalUsers: 8,
  activeToday: 6,
  blockedCount: 2,
  availableCodes: 0,
  usedCodes: 0,
};

const RECENT_USERS: Parameters<typeof UsersOverviewPanel>[0]['recentUsers'] =
  [];

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('UsersOverviewPanel', () => {
  it('shows user totals and opens the requested tab', () => {
    const onViewAll = vi.fn<(tabId: string) => void>();
    render(
      <UsersOverviewPanel
        stats={PANEL_STATS}
        recentUsers={RECENT_USERS}
        onViewAll={onViewAll}
        targetTab="users"
      />,
    );

    expect(screen.getByText('8')).toBeInTheDocument();
    expect(screen.getByText('6')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: 'admin.dashboard.viewAll' }),
    );

    expect(onViewAll).toHaveBeenCalledWith('users');
  });
});
