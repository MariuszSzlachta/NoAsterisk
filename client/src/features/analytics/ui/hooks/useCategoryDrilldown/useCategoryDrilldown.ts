import type { StoredTransaction } from '#model/transaction/types';

import { useCategoryDrilldownQuery } from '#features/analytics/api/useCategoryDrilldownQuery';
import type {
  CategoryBreakdownFilters,
  CategoryDrilldownData,
} from '#features/analytics/model/types';
import type { QueryState } from '#shared/api';

export const useCategoryDrilldown = (
  categoryId: string,
  filters: CategoryBreakdownFilters,
  transactions: ReadonlyArray<StoredTransaction>,
): QueryState<CategoryDrilldownData> =>
  useCategoryDrilldownQuery(categoryId, filters, transactions);
