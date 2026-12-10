import type { DateRange } from 'react-day-picker';

import { mapBudgetRecordToViewModel } from '#features/budgets/model/map-budget-record-to-view-model';
import type { BudgetFilterTab } from '#features/budgets/model/types/budget-filter-tab';
import type { BudgetPeriodFilter } from '#features/budgets/model/types/budget-period-filter';
import type { BudgetTransactionInput } from '#features/budgets/model/types/budget-transaction-input';
import type { BudgetViewModel } from '#features/budgets/model/types/budget-view-model';
import { useBudgetsStore } from '#features/budgets/store/useBudgetsStore';
import { usePeriodHistoryStore } from '#features/budgets/store/usePeriodHistoryStore';
import { doesBudgetPeriodOverlap } from '#features/budgets/ui/hooks/useBudgetGrid/does-budget-period-overlap';

interface UseBudgetGridReturn {
  readonly budgets: readonly BudgetViewModel[];
  readonly isEmpty: boolean;
}

export const useBudgetGrid = (
  activeTab: BudgetFilterTab,
  selectedPeriod: BudgetPeriodFilter,
  customRange?: DateRange,
  transactions: readonly BudgetTransactionInput[] = [],
  now: Date = new Date(),
): UseBudgetGridReturn => {
  const allBudgets = useBudgetsStore((s) => s.budgets);
  const periodHistory = usePeriodHistoryStore((s) => s.history);

  const standardBudgets = allBudgets.filter(
    (b) => !b.isArchived && b.budgetType !== 'savings',
  );

  const activeBudgets =
    selectedPeriod === 'savings'
      ? []
      : standardBudgets.filter((budget) =>
          selectedPeriod === 'custom'
            ? Boolean(
                customRange?.from &&
                customRange.to &&
                doesBudgetPeriodOverlap(budget, customRange, now),
              )
            : budget.period !== null && budget.period.type === selectedPeriod,
        );

  const viewModels = activeBudgets.map((b) =>
    mapBudgetRecordToViewModel(b, transactions, now, periodHistory),
  );

  const filtered =
    activeTab === 'needsAttention'
      ? viewModels.filter(
          (b) => b.status === 'overBudget' || b.status === 'warning',
        )
      : viewModels;

  return {
    budgets: filtered,
    isEmpty: filtered.length === 0,
  };
};
