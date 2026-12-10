import type { StoredTransaction } from '#model/transaction/types';

import type { CategoryBreakdownFilters } from '#features/analytics/model/types';

export const matchesMetric = (
  transaction: StoredTransaction,
  metric: CategoryBreakdownFilters['metric'],
): boolean =>
  metric === 'expenses' ? transaction.amount < 0 : transaction.amount > 0;
