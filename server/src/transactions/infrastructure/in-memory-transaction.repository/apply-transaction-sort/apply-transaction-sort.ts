import { Transaction } from '@budget/domain';
import type { TransactionSortField } from '@transactions/application/ports/transaction.repository';
import { SortDirection } from '@shared/application/types/paged-query.types';

export const applyTransactionSort = (
  items: readonly Transaction[],
  field?: TransactionSortField,
  direction?: SortDirection,
): readonly Transaction[] => {
  if (!field) {
    return items;
  }

  const directionMultiplier = direction === SortDirection.Asc ? 1 : -1;

  return items.toSorted((left, right) => {
    switch (field) {
      case 'date':
        return (
          (left.date.getTime() - right.date.getTime()) * directionMultiplier
        );
      case 'amount':
        return (left.money.amount - right.money.amount) * directionMultiplier;
      case 'type':
        return left.type.localeCompare(right.type) * directionMultiplier;
      case 'createdAt':
        return (
          (left.createdAt.getTime() - right.createdAt.getTime()) *
          directionMultiplier
        );
    }
  });
};
