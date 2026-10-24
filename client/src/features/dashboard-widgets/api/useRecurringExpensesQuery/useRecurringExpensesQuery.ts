import type { QueryState } from '#shared/api';

export interface RecurringExpenseDto {
  readonly id: string;
  readonly name: string;
  readonly amount: number;
  readonly cycle: 'monthly' | 'yearly';
}

// Recurring detection is not implemented yet. Do not present sample expenses as
// the user's real financial data.
export const useRecurringExpensesQuery = (): QueryState<
  RecurringExpenseDto[]
> => ({
  status: 'loaded',
  data: [],
});
