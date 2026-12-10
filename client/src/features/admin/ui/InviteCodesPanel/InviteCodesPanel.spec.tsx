import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { InviteCodesPanel } from '#features/admin/ui/InviteCodesPanel/InviteCodesPanel';

const PANEL_STATS = {
  totalUsers: 0,
  activeToday: 0,
  blockedCount: 0,
  availableCodes: 3,
  usedCodes: 2,
};

const RECENT_CODES: Parameters<typeof InviteCodesPanel>[0]['recentCodes'] = [];

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('InviteCodesPanel', () => {
  it('shows code availability and navigates to code management', () => {
    const onGenerate = vi.fn<(tabId: string) => void>();
    render(
      <InviteCodesPanel
        stats={PANEL_STATS}
        recentCodes={RECENT_CODES}
        onGenerate={onGenerate}
        targetTab="codes"
      />,
    );

    expect(
      screen.getByText(
        '3 admin.dashboard.codesAvailable · 2 admin.dashboard.codesUsed',
      ),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: 'admin.dashboard.generateCode' }),
    );

    expect(onGenerate).toHaveBeenCalledWith('codes');
  });
});
