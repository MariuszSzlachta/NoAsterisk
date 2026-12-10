import { Money, Transaction, TransactionType } from '@budget/domain';
import { transactions } from '@shared/infrastructure/database/schema';
import { mapPostgresRowToTransaction } from '@transactions/infrastructure/map-postgres-row-to-transaction';

describe('mapPostgresRowToTransaction', () => {
  const row: typeof transactions.$inferSelect = {
    id: 'transaction-1',
    workspaceId: 'workspace-1',
    accountId: 'account-1',
    title: 'Groceries',
    amount: '125.50',
    currency: 'pln',
    type: TransactionType.Expense,
    date: new Date('2025-03-04T05:06:07.000Z'),
    categoryIds: ['category-1'],
    contentHash: 'content-hash-1',
    budgetId: 'budget-1',
    balance: '825.25',
    createdAt: new Date('2025-03-05T05:06:07.000Z'),
  };

  it('restores the full domain transaction from a database row', () => {
    expect(mapPostgresRowToTransaction(row)).toEqual(
      new Transaction(
        'transaction-1',
        'workspace-1',
        'account-1',
        Money.of(125.5, 'pln'),
        TransactionType.Expense,
        ['category-1'],
        'Groceries',
        new Date('2025-03-04T05:06:07.000Z'),
        new Date('2025-03-05T05:06:07.000Z'),
        'content-hash-1',
        825.25,
        'budget-1',
      ),
    );
  });

  it('returns undefined when no row exists', () => {
    expect(mapPostgresRowToTransaction(undefined)).toBeUndefined();
  });

  it('rejects a row with an unsupported persisted transaction type', () => {
    expect(() =>
      mapPostgresRowToTransaction({ ...row, type: 'Transfer' }),
    ).toThrow("Corrupted DB data: invalid transaction type 'Transfer'");
  });
});
