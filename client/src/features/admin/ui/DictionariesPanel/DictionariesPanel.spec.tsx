import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DictionariesPanel } from '#features/admin/ui/DictionariesPanel/DictionariesPanel';

const PANEL_ITEMS: Parameters<typeof DictionariesPanel>[0]['items'] = [
  { label: 'Cities', count: 12, lastUpdated: '2026-01-02' },
];

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('DictionariesPanel', () => {
  it('shows dictionary counts and opens the requested tab', () => {
    const onManage = vi.fn<(tabId: string) => void>();
    render(
      <DictionariesPanel
        items={PANEL_ITEMS}
        onManage={onManage}
        targetTab="dictionaries"
      />,
    );

    expect(screen.getByText('Cities')).toBeInTheDocument();
    expect(
      screen.getByText('12 admin.dashboard.entries · 2026-01-02'),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: 'admin.dashboard.manage' }),
    );

    expect(onManage).toHaveBeenCalledWith('dictionaries');
  });
});
