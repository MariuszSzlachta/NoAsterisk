import type { TransactionViewModel } from '#features/transactions/model/types';
import type { GridColumn } from '#shared/adapters/grid';

export const amountComparator: NonNullable<
  GridColumn<TransactionViewModel>['comparator']
> = (valueA, valueB) => {
  const amountA =
    typeof valueA === 'number' && Number.isFinite(valueA) ? valueA : undefined;
  const amountB =
    typeof valueB === 'number' && Number.isFinite(valueB) ? valueB : undefined;

  if (amountA === undefined && amountB === undefined) {
    return 0;
  }

  if (amountA === undefined) {
    return 1;
  }

  if (amountB === undefined) {
    return -1;
  }

  return amountA - amountB;
};
