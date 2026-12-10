import type { CategoryInfo } from '#model/category/types';
import type { StoredTransaction } from '#model/transaction/types';

import { RECENT_LIMIT } from '#features/dashboard-widgets/api/useRecentTransactionsQuery/recent-limit';
import type { RecentTransactionDto } from '#features/dashboard-widgets/api/useRecentTransactionsQuery/types';
import {
  createCategoryLabelMap,
  getDashboardCategoryLabel,
} from '#features/dashboard-widgets/model/category-label';
import { formatAmount } from '#features/dashboard-widgets/model/transformers';
import type { QueryState } from '#shared/api';

export const useRecentTransactionsQuery = (
  transactions: ReadonlyArray<StoredTransaction>,
  categories: ReadonlyArray<CategoryInfo>,
): QueryState<readonly RecentTransactionDto[]> => {
  const categoryLabels = createCategoryLabelMap(categories);

  const sorted = [...transactions].toSorted((a, b) =>
    b.date.localeCompare(a.date),
  );

  const data: readonly RecentTransactionDto[] = sorted
    .slice(0, RECENT_LIMIT)
    .map((tx) => {
      const lines = tx.description.split('\n');
      const merchant = lines[0] ?? tx.description;
      const direction: 'income' | 'expense' =
        tx.amount >= 0 ? 'income' : 'expense';
      const dateFormatted = new Date(tx.date).toLocaleDateString('pl-PL', {
        day: 'numeric',
        month: 'short',
      });

      return {
        id: tx.id,
        merchant,
        category: getDashboardCategoryLabel(tx.categoryId, categoryLabels),
        date: dateFormatted,
        amount: formatAmount(tx.amount),
        direction,
      };
    });

  return { status: 'loaded', data };
};
