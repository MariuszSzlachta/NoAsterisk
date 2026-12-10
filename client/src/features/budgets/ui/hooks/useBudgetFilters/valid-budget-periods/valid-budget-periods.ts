import type { BudgetPeriodFilter } from '#features/budgets/model/types/budget-period-filter';

export const VALID_BUDGET_PERIODS: ReadonlyArray<BudgetPeriodFilter> = [
  'monthly',
  'yearly',
  'custom',
  'savings',
];
