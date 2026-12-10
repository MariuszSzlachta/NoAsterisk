import { useMemo, useState } from 'react';

import { getInflowHistory } from '#features/budgets/model/get-inflow-history';
import { mapSavingsBudgetToViewModel } from '#features/budgets/model/map-savings-budget-to-view-model';
import type { SavingsBudgetViewModel } from '#features/budgets/model/types/savings-budget-view-model';
import { useBudgetsStore } from '#features/budgets/store/useBudgetsStore';
import { usePeriodHistoryStore } from '#features/budgets/store/usePeriodHistoryStore';
import type { InflowDisplayEntry } from '#features/budgets/ui/hooks/useSavingsCard/types';

// ─── Types ───────────────────────────────────────────────────────

interface UseSavingsCardProps {
  readonly budgetId: string;
}

interface UseSavingsCardReturn {
  readonly vm: SavingsBudgetViewModel | null;
  readonly inflowHistory: readonly InflowDisplayEntry[];
  readonly isHistoryExpanded: boolean;
  readonly handleToggleHistory: () => void;
}

// ─── Hook ────────────────────────────────────────────────────────

export const useSavingsCard = ({
  budgetId,
}: UseSavingsCardProps): UseSavingsCardReturn => {
  const allBudgets = useBudgetsStore((s) => s.budgets);
  const history = usePeriodHistoryStore((s) => s.history);
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(false);

  const budget = allBudgets.find((b) => b.id === budgetId);

  const vm = useMemo(
    () =>
      budget ? mapSavingsBudgetToViewModel(budget, history, allBudgets) : null,
    [budget, history, allBudgets],
  );

  const inflowHistory: readonly InflowDisplayEntry[] = useMemo(
    () =>
      budget
        ? getInflowHistory(budgetId, history, allBudgets).map((entry) => ({
            id: entry.id,
            amount: entry.amount,
            sourceBudgetName: entry.sourceBudgetName,
            displayDate: entry.date.split('T')[0] ?? entry.date,
          }))
        : [],
    [budget, budgetId, history, allBudgets],
  );

  const handleToggleHistory = (): void => {
    setIsHistoryExpanded((prev) => !prev);
  };

  return {
    vm,
    inflowHistory,
    isHistoryExpanded,
    handleToggleHistory,
  };
};
