import type { BudgetPeriodFilter } from '#features/budgets/model/types/budget-period-filter';
import { VALID_BUDGET_PERIODS } from '#features/budgets/ui/hooks/useBudgetFilters/valid-budget-periods';

export const isBudgetPeriodFilter = (
  value: string,
): value is BudgetPeriodFilter =>
  VALID_BUDGET_PERIODS.some((period) => period === value);
