import type { StoredTransaction } from '#model/transaction/types';

import { computeCategoryBreakdown } from '#features/analytics/model/category-breakdown';
import { getDateRange } from '#features/analytics/model/date-range';
import type {
  CategoryBreakdownFilters,
  CategoryBreakdownItem,
} from '#features/analytics/model/types';
import type { QueryState } from '#shared/api';

/**
 * Provides category breakdown data computed from local transactions.
 * Delegates all computation to model/category-breakdown.
 */
export const useCategoryBreakdownQuery = (
  filters: CategoryBreakdownFilters,
  transactions: ReadonlyArray<StoredTransaction>,
): QueryState<readonly CategoryBreakdownItem[]> => {
  const dateRange = getDateRange(filters.period);
  const data = computeCategoryBreakdown(
    transactions,
    dateRange,
    filters.metric,
  );

  return { status: 'loaded', data };
};
