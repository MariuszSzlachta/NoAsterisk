import { Money, Transaction, isTransactionType } from '@budget/domain';
import { transactions } from '@shared/infrastructure/database/schema';

export const mapPostgresRowToTransaction = (
  row: typeof transactions.$inferSelect | undefined,
): Transaction | undefined => {
  if (row === undefined) {
    return undefined;
  }

  if (!isTransactionType(row.type)) {
    throw new Error(
      `Corrupted DB data: invalid transaction type '${row.type}'`,
    );
  }

  return new Transaction(
    row.id,
    row.workspaceId,
    row.accountId,
    Money.of(Number(row.amount), row.currency),
    row.type,
    Array.isArray(row.categoryIds) &&
      row.categoryIds.every(
        (value): value is string => typeof value === 'string',
      )
      ? row.categoryIds
      : [],
    row.title,
    row.date,
    row.createdAt,
    row.contentHash ?? undefined,
    row.balance ? Number(row.balance) : undefined,
    row.budgetId ?? undefined,
  );
};
