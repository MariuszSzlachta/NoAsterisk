import { TransactionType } from '@budget/domain';
import type { TransactionCommandType } from '@transactions/application/commands/transaction-command-type-map/types';

export const transactionCommandTypeMap: Record<
  TransactionCommandType,
  TransactionType
> = {
  income: TransactionType.Income,
  expense: TransactionType.Expense,
  adjustment: TransactionType.Adjustment,
};
