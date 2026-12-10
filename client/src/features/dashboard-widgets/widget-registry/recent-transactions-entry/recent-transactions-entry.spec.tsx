import { MemoryRouter } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useRecentTransactionsWidget } from '#features/dashboard-widgets/ui/hooks/useRecentTransactionsWidget';
import { RecentTransactionsEntry } from '#features/dashboard-widgets/widget-registry/recent-transactions-entry';

vi.mock(
  '#features/dashboard-widgets/ui/hooks/useRecentTransactionsWidget',
  () => ({
    useRecentTransactionsWidget: vi.fn<typeof useRecentTransactionsWidget>(),
  }),
);

const mockUseRecentTransactionsWidget = vi.mocked(useRecentTransactionsWidget);
const sources = { budgets: [], categories: [], transactions: [] };

describe('RecentTransactionsEntry', () => {
  it('shows the empty-transaction state and transactions destination', () => {
    mockUseRecentTransactionsWidget.mockReturnValue({
      status: 'loaded',
      data: [],
    });

    render(
      <MemoryRouter>
        <RecentTransactionsEntry {...sources} />
      </MemoryRouter>,
    );

    expect(screen.getByText('Ostatnie transakcje')).not.toBeNull();
    expect(screen.getByText('Brak transakcji')).not.toBeNull();
    expect(screen.getByRole('link', { name: 'Wszystkie →' })).toHaveAttribute(
      'href',
      '/transactions',
    );
  });
});
