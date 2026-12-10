import { transactions } from '@shared/infrastructure/database/schema';
import type { TransactionSortField } from '@transactions/application/ports/transaction.repository';

export const getTransactionSortColumn = (
  field: TransactionSortField,
):
  | typeof transactions.date
  | typeof transactions.amount
  | typeof transactions.type
  | typeof transactions.createdAt => {
  switch (field) {
    case 'date':
      return transactions.date;
    case 'amount':
      return transactions.amount;
    case 'type':
      return transactions.type;
    case 'createdAt':
      return transactions.createdAt;
  }
};
