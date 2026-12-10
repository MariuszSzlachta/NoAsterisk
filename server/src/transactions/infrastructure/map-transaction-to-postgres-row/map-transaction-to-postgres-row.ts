import { Transaction } from '@budget/domain';
import { transactions } from '@shared/infrastructure/database/schema';

export const mapTransactionToPostgresRow = (
  transaction: Transaction,
): typeof transactions.$inferInsert => ({
  id: transaction.id,
  workspaceId: transaction.workspaceId,
  accountId: transaction.accountId,
  title: transaction.description,
  amount: transaction.money.amount.toString(),
  currency: transaction.money.currency,
  type: transaction.type,
  date: transaction.date,
  categoryIds: [...transaction.categoryIds],
  contentHash: transaction.contentHash ?? null,
  budgetId: transaction.budgetId ?? null,
  balance: transaction.balance?.toString() ?? null,
  createdAt: transaction.createdAt,
});
