import { Transaction } from '@budget/domain';
import type { TransactionFilter } from '@transactions/application/ports/transaction.repository';

export const applyTransactionFilters = (
  items: readonly Transaction[],
  workspaceId: string,
  filter?: TransactionFilter,
): readonly Transaction[] => {
  const workspaceItems = items.filter(
    (transaction) => transaction.workspaceId === workspaceId,
  );

  if (!filter) {
    return workspaceItems;
  }

  return workspaceItems.filter((transaction) => {
    if (filter.type && transaction.type.toLowerCase() !== filter.type) {
      return false;
    }

    if (
      filter.categoryIds &&
      filter.categoryIds.length > 0 &&
      !filter.categoryIds.some((id) => transaction.categoryIds.includes(id))
    ) {
      return false;
    }

    if (filter.dateFrom && transaction.date < filter.dateFrom) {
      return false;
    }

    if (filter.dateTo && transaction.date > filter.dateTo) {
      return false;
    }

    if (
      filter.amountMin !== undefined &&
      transaction.money.amount < filter.amountMin
    ) {
      return false;
    }

    if (
      filter.amountMax !== undefined &&
      transaction.money.amount > filter.amountMax
    ) {
      return false;
    }

    if (
      filter.description &&
      !transaction.description
        .toLowerCase()
        .includes(filter.description.toLowerCase())
    ) {
      return false;
    }

    return true;
  });
};
