import type { CategoryInfo } from '#model/category';

import { formatTransactionDate } from '#features/transactions/model/transformers/format-transaction-date';
import { splitTransactionDescription } from '#features/transactions/model/transformers/split-transaction-description';
import type {
  StoredTransaction,
  TransactionViewModel,
} from '#features/transactions/model/types';

export const mapStoredToViewModel = (
  stored: StoredTransaction,
  categories?: ReadonlyMap<string, CategoryInfo>,
): TransactionViewModel => {
  const { merchant, description } = splitTransactionDescription(
    stored.description,
  );
  const category = stored.categoryId
    ? categories?.get(stored.categoryId)
    : undefined;

  return {
    id: stored.id,
    date: stored.date,
    dateFormatted: formatTransactionDate(stored.date),
    merchant,
    description,
    amount: stored.amount,
    currency: stored.currency,
    type: stored.amount >= 0 ? 'income' : 'expense',
    categoryId: stored.categoryId,
    categoryLabel: category?.label,
    categoryColor: category?.color,
    accountName: stored.accountName,
  };
};
