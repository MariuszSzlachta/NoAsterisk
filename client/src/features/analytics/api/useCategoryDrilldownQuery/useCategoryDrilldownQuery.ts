import type { StoredTransaction } from '#model/transaction/types';

import { computeCategoryDrilldown } from '#features/analytics/model/category-drilldown';
import { getDateRange } from '#features/analytics/model/date-range';
import type {
  CategoryBreakdownFilters,
  CategoryDrilldownData,
} from '#features/analytics/model/types';
import type { QueryState } from '#shared/api';

/**
 * Provides category drilldown data (trend + recent transactions) computed from local transactions.
 * Delegates all computation to model/category-drilldown.
 */
export const useCategoryDrilldownQuery = (
  categoryId: string,
  filters: CategoryBreakdownFilters,
  transactions: ReadonlyArray<StoredTransaction>,
): QueryState<CategoryDrilldownData> => {
  const dateRange = getDateRange(filters.period);
  const data = computeCategoryDrilldown(
    transactions,
    categoryId,
    dateRange,
    filters.metric,
  );

  return { status: 'loaded', data };
};
