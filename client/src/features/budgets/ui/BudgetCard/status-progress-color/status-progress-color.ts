import type { BudgetStatus } from '#features/budgets/model/types/budget-status';

export const STATUS_PROGRESS_COLOR: Record<
  BudgetStatus,
  'primary' | 'income' | 'expense' | 'warning'
> = {
  awaitingClosure: 'warning',
  overBudget: 'expense',
  warning: 'warning',
  onTrack: 'primary',
  surplus: 'income',
  newPeriod: 'primary',
};
