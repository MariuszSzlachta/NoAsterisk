import type { StoredTransaction } from '#model/transaction/types';

import { UNCATEGORIZED_CATEGORY_ID } from '#features/analytics/model/category-breakdown/uncategorized-category-id';

export const matchesCategory = (
  transaction: StoredTransaction,
  categoryId: string,
): boolean =>
  (transaction.categoryId ?? UNCATEGORIZED_CATEGORY_ID) === categoryId;
