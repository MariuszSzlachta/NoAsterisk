import type { RecurringExpenseDto } from '#features/dashboard-widgets/api/useRecurringExpensesQuery/types';
import type { QueryState } from '#shared/api';

// Recurring detection is not implemented yet. Do not present sample expenses as
// the user's real financial data.
export const useRecurringExpensesQuery = (): QueryState<
  readonly RecurringExpenseDto[]
> => ({
  status: 'loaded',
  data: [],
});
