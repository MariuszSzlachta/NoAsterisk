import type { UncategorizedTransaction } from '#model/rules/uncategorized-transaction';

export const filterUncategorized = (
  transactions: ReadonlyArray<UncategorizedTransaction>,
): ReadonlyArray<UncategorizedTransaction> =>
  transactions.filter((tx) => tx.categoryId === undefined);
