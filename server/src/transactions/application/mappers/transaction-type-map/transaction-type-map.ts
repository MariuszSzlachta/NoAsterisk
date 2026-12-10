import { TransactionType } from '@budget/domain';
import type { TransactionResponseDto } from '@transactions/application/dto/transaction-response';

export const TRANSACTION_TYPE_MAP: Record<
  TransactionType,
  TransactionResponseDto['type']
> = {
  [TransactionType.Income]: 'income',
  [TransactionType.Expense]: 'expense',
  [TransactionType.Adjustment]: 'adjustment',
};
