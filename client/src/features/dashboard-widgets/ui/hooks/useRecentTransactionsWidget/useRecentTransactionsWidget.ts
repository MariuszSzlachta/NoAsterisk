import type { CategoryInfo } from '#model/category/types';
import type { StoredTransaction } from '#model/transaction/types';

import { useRecentTransactionsQuery } from '#features/dashboard-widgets/api/useRecentTransactionsQuery';
import { mapRecentTransactionDtoToVm } from '#features/dashboard-widgets/model/transformers';
import type { RecentTransactionVM } from '#features/dashboard-widgets/model/types';
import type { QueryState } from '#shared/api';

export const useRecentTransactionsWidget = (
  transactions: ReadonlyArray<StoredTransaction>,
  categories: ReadonlyArray<CategoryInfo>,
): QueryState<readonly RecentTransactionVM[]> => {
  const state = useRecentTransactionsQuery(transactions, categories);
  if (state.status !== 'loaded') {
    return state;
  }

  return {
    status: 'loaded',
    data: state.data.map(mapRecentTransactionDtoToVm),
  };
};
