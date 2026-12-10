import { Money, Transaction, TransactionType } from '@budget/domain';
import { applyTransactionFilters } from '@transactions/infrastructure/in-memory-transaction.repository/apply-transaction-filters';

describe('applyTransactionFilters', () => {
  it('filters workspace, amount and description', () => {
    const transactions = [
      new Transaction(
        'tx-match',
        'workspace-a',
        'account-a',
        Money.of(15, 'PLN'),
        TransactionType.Expense,
        [],
        'Coffee beans',
        new Date('2025-01-15T00:00:00.000Z'),
        new Date('2025-01-15T00:00:00.000Z'),
      ),
      new Transaction(
        'tx-low-amount',
        'workspace-a',
        'account-a',
        Money.of(5, 'PLN'),
        TransactionType.Expense,
        [],
        'Coffee shop',
        new Date('2025-01-15T00:00:00.000Z'),
        new Date('2025-01-15T00:00:00.000Z'),
      ),
      new Transaction(
        'tx-other-workspace',
        'workspace-b',
        'account-b',
        Money.of(20, 'PLN'),
        TransactionType.Expense,
        [],
        'Coffee shop',
        new Date('2025-01-15T00:00:00.000Z'),
        new Date('2025-01-15T00:00:00.000Z'),
      ),
    ];

    const result = applyTransactionFilters(transactions, 'workspace-a', {
      amountMin: 10,
      description: 'coffee',
    });

    expect(result.map((transaction) => transaction.id)).toEqual(['tx-match']);
  });
});
