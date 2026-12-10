import type { BudgetPeriodFilter } from '#features/budgets';

export const isBudgetPeriodFilter = (
  value: string,
): value is BudgetPeriodFilter =>
  value === 'monthly' || value === 'yearly' || value === 'custom';
