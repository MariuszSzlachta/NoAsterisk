import type { TransactionViewModel } from '#features/transactions/model/types';

export const getTransactionRowId = (row: TransactionViewModel): string =>
  row.id;
