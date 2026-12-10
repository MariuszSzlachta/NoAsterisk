import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { AdminDashboard } from '#features/admin/ui/AdminDashboard/AdminDashboard';
import { useAdminDashboard } from '#features/admin/ui/hooks/useAdminDashboard';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#features/admin/ui/hooks/useAdminDashboard', () => ({
  useAdminDashboard: vi.fn<typeof useAdminDashboard>(),
}));

describe('AdminDashboard', () => {
  it('navigates to users from the loaded dashboard', () => {
    vi.mocked(useAdminDashboard).mockReturnValue({
      status: 'loaded',
      stats: {
        totalUsers: 1,
        activeToday: 1,
        blockedCount: 0,
        availableCodes: 0,
        usedCodes: 0,
      },
      recentUsers: [],
      recentCodes: [],
      dictionaryItems: [],
    });
    const onNavigateToTab = vi.fn<(tabId: string) => void>();

    render(<AdminDashboard onNavigateToTab={onNavigateToTab} />);

    fireEvent.click(
      screen.getByRole('button', { name: 'admin.dashboard.viewAll' }),
    );

    expect(onNavigateToTab).toHaveBeenCalledWith('users');
  });
});
