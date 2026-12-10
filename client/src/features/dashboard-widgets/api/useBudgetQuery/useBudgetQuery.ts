import type {
  BudgetDto,
  BudgetProgressSources,
} from '#features/dashboard-widgets/model/types';
import type { QueryState } from '#shared/api';

export const useBudgetQuery = (
  sources: BudgetProgressSources,
): QueryState<readonly BudgetDto[]> => {
  const { budgets, transactions } = sources;
  const data: readonly BudgetDto[] = budgets
    .filter((b) => !b.isArchived && b.budgetType === 'standard')
    .map((budget) => {
      const assigned = transactions.filter((tx) => tx.budgetId === budget.id);
      const spent = Math.abs(
        assigned
          .filter((tx) => tx.amount < 0)
          .reduce((sum, tx) => sum + tx.amount, 0),
      );
      return {
        label: budget.name,
        spent,
        limit: budget.limitAmount,
        color: budget.color,
      };
    });

  return { status: 'loaded', data };
};
