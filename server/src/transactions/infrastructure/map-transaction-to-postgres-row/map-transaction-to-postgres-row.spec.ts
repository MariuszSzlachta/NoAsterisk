import { Money, Transaction, TransactionType } from '@budget/domain';
import { mapTransactionToPostgresRow } from '@transactions/infrastructure/map-transaction-to-postgres-row';

describe('mapTransactionToPostgresRow', () => {
  it('maps all domain fields to the Drizzle insert shape', () => {
    const transaction = new Transaction(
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
    );

    expect(mapTransactionToPostgresRow(transaction)).toEqual({
      id: 'transaction-1',
      workspaceId: 'workspace-1',
      accountId: 'account-1',
      title: 'Groceries',
      amount: '125.5',
      currency: 'PLN',
      type: TransactionType.Expense,
      date: new Date('2025-03-04T05:06:07.000Z'),
      categoryIds: ['category-1'],
      contentHash: 'content-hash-1',
      budgetId: 'budget-1',
      balance: '825.25',
      createdAt: new Date('2025-03-05T05:06:07.000Z'),
    });
  });
});
