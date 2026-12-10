import { useState } from 'react';

import type { BudgetPeriodFilter } from '#features/budgets/model/types/budget-period-filter';
import { isBudgetPeriodFilter } from '#features/budgets/ui/hooks/useBudgetFilters/is-budget-period-filter';

// ─── Hook ────────────────────────────────────────────────────────

interface UseBudgetFiltersReturn {
  readonly selectedPeriod: BudgetPeriodFilter;
  readonly handlePeriodChange: (period: string) => void;
}

export const useBudgetFilters = (): UseBudgetFiltersReturn => {
  const [selectedPeriod, setSelectedPeriod] =
    useState<BudgetPeriodFilter>('monthly');

  const handlePeriodChange = (period: string): void => {
    if (isBudgetPeriodFilter(period)) {
      setSelectedPeriod(period);
    }
  };

  return { selectedPeriod, handlePeriodChange };
};
