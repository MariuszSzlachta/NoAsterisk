import { Money, Transaction, TransactionType } from '@budget/domain';
import { SortDirection } from '@shared/application/types/paged-query.types';
import { applyTransactionSort } from '@transactions/infrastructure/in-memory-transaction.repository/apply-transaction-sort';

describe('applyTransactionSort', () => {
  it('sorts by amount without changing the input order', () => {
    const transactions = [
      new Transaction(
        'tx-larger',
        'workspace-a',
        'account-a',
        Money.of(20, 'PLN'),
        TransactionType.Expense,
        [],
        'Larger amount',
        new Date('2025-01-15T00:00:00.000Z'),
        new Date('2025-01-15T00:00:00.000Z'),
      ),
      new Transaction(
        'tx-smaller',
        'workspace-a',
        'account-a',
        Money.of(10, 'PLN'),
        TransactionType.Expense,
        [],
        'Smaller amount',
        new Date('2025-01-15T00:00:00.000Z'),
        new Date('2025-01-15T00:00:00.000Z'),
      ),
    ];

    const result = applyTransactionSort(
      transactions,
      'amount',
      SortDirection.Asc,
    );

    expect(result.map((transaction) => transaction.id)).toEqual([
      'tx-smaller',
      'tx-larger',
    ]);
    expect(transactions.map((transaction) => transaction.id)).toEqual([
      'tx-larger',
      'tx-smaller',
    ]);
  });
});
