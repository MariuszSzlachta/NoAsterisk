import { computeBudgetKpis } from '#features/budgets/model/compute-budget-kpis';
import { mapBudgetRecordToViewModel } from '#features/budgets/model/map-budget-record-to-view-model';
import type { BudgetKpiVM } from '#features/budgets/model/types/budget-kpi-vm';
import type { BudgetTransactionInput } from '#features/budgets/model/types/budget-transaction-input';
import { useBudgetsStore } from '#features/budgets/store/useBudgetsStore';
import { usePeriodHistoryStore } from '#features/budgets/store/usePeriodHistoryStore';
import { DEFAULT_BUDGET_CURRENCY } from '#features/budgets/ui/hooks/useBudgetKpi/default-budget-currency';

export const useBudgetKpi = (
  transactions: readonly BudgetTransactionInput[] = [],
): BudgetKpiVM => {
  const budgets = useBudgetsStore((s) => s.budgets);
  const periodHistory = usePeriodHistoryStore((s) => s.history);

  const now = new Date();
  const activeBudgets = budgets.filter(
    (b) => !b.isArchived && b.budgetType !== 'savings',
  );
  const viewModels = activeBudgets.map((b) =>
    mapBudgetRecordToViewModel(b, transactions, now, periodHistory),
  );

  return computeBudgetKpis(viewModels, DEFAULT_BUDGET_CURRENCY);
};
