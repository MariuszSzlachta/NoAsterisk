import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { BudgetKpiRow } from '#features/budgets/ui/BudgetKpiRow/BudgetKpiRow';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#features/budgets/ui/hooks/useBudgetKpi', () => ({
  useBudgetKpi: () => ({
    totalPlanned: 1000,
    totalSpent: 250,
    totalRemaining: 750,
    needsAttentionCount: 1,
    currency: 'PLN',
  }),
}));

describe('BudgetKpiRow', () => {
  it('renders all budget summary metrics', () => {
    render(<BudgetKpiRow />);

    expect(screen.getByText('budgets.kpi.totalPlanned')).toBeInTheDocument();
    expect(screen.getByText('budgets.kpi.totalSpent')).toBeInTheDocument();
    expect(screen.getByText('budgets.kpi.totalRemaining')).toBeInTheDocument();
    expect(screen.getByText('budgets.kpi.needsAttention')).toBeInTheDocument();
  });
});
