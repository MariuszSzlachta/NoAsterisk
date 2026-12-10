import type { CategoryInfo } from '#model/category/types';
import type { StoredTransaction } from '#model/transaction/types';

import { useCategoryBreakdownQuery } from '#features/dashboard-widgets/api/useCategoryBreakdownQuery';
import { groupCategoryTail } from '#features/dashboard-widgets/model/transformers';
import type { ChartDataPoint } from '#shared/adapters/charts';
import type { QueryState } from '#shared/api';

export const useCategoryDonutWidget = (
  transactions: ReadonlyArray<StoredTransaction>,
  categories: ReadonlyArray<CategoryInfo>,
): QueryState<readonly ChartDataPoint[]> => {
  const state = useCategoryBreakdownQuery(transactions, categories);
  if (state.status !== 'loaded') {
    return state;
  }

  return { status: 'loaded', data: groupCategoryTail(state.data) };
};
