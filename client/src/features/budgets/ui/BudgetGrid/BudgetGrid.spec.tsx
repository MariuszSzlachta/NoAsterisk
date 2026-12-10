import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { BudgetGrid } from '#features/budgets/ui/BudgetGrid/BudgetGrid';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#features/budgets/ui/hooks/useBudgetGrid', () => ({
  useBudgetGrid: () => ({ budgets: [], isEmpty: true }),
}));

describe('BudgetGrid', () => {
  it('shows the empty state when no budgets match the filters', () => {
    render(<BudgetGrid activeTab="all" selectedPeriod="monthly" />);

    expect(screen.getByText('budgets.grid.empty')).toBeInTheDocument();
  });
});
