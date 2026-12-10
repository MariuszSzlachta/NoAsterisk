import type { BudgetFilterTab } from '#features/budgets';

export const isBudgetFilterTab = (value: string): value is BudgetFilterTab =>
  value === 'all' || value === 'needsAttention';
