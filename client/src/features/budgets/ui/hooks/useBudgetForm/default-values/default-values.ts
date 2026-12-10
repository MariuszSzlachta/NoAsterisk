import type { BudgetFormValues } from '#features/budgets/ui/hooks/useBudgetForm/types';

export const DEFAULT_VALUES: BudgetFormValues = {
  budgetType: 'standard',
  name: '',
  color: '#3b82f6',
  limitAmount: '',
  limitCurrency: 'PLN',
  periodType: 'monthly',
  dateFrom: '',
  dateTo: '',
};
