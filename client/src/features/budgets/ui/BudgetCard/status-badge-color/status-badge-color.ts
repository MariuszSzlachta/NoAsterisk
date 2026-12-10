import type { BudgetStatus } from '#features/budgets/model/types/budget-status';

export const STATUS_BADGE_COLOR: Record<
  BudgetStatus,
  'expense' | 'warning' | 'income' | 'blue' | 'neutral'
> = {
  awaitingClosure: 'warning',
  overBudget: 'expense',
  warning: 'warning',
  onTrack: 'income',
  surplus: 'income',
  newPeriod: 'blue',
};
