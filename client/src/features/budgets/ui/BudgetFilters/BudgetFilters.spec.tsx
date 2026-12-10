import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { BudgetFilterTab } from '#features/budgets/model/types/budget-filter-tab';
import type { BudgetPeriodFilter } from '#features/budgets/model/types/budget-period-filter';
import { BudgetFilters } from '#features/budgets/ui/BudgetFilters/BudgetFilters';
import type { FilterTab } from '#shared/ui/FilterTabs';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const statusTabs: readonly FilterTab[] = [
  { id: 'all', label: 'All' },
  { id: 'needsAttention', label: 'Needs attention' },
];

describe('BudgetFilters', () => {
  it('reports selected status and period changes', () => {
    const onTabChange = vi.fn<(tab: BudgetFilterTab) => void>();
    const onPeriodChange = vi.fn<(period: BudgetPeriodFilter) => void>();

    render(
      <BudgetFilters
        statusTabs={statusTabs}
        activeTab="all"
        onTabChange={onTabChange}
        selectedPeriod="monthly"
        onPeriodChange={onPeriodChange}
      />,
    );

    fireEvent.click(screen.getByRole('tab', { name: 'Needs attention' }));
    fireEvent.click(
      screen.getByRole('tab', { name: 'budgets.filters.yearly' }),
    );

    expect(onTabChange).toHaveBeenCalledWith('needsAttention');
    expect(onPeriodChange).toHaveBeenCalledWith('yearly');
  });
});
