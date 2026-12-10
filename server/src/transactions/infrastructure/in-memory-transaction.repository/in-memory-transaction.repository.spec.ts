import { Money, Transaction, TransactionType } from '@budget/domain';
import { SortDirection } from '@shared/application/types/paged-query.types';
import { InMemoryTransactionRepository } from '@transactions/infrastructure/in-memory-transaction.repository';

describe('InMemoryTransactionRepository', () => {
  it('filters by workspace and description before sorting the page', async () => {
    const repository = new InMemoryTransactionRepository();
    await repository.saveMany([
      new Transaction(
        'tx-20',
        'workspace-a',
        'account-a',
        Money.of(20, 'PLN'),
        TransactionType.Expense,
        [],
        'Coffee beans',
        new Date('2025-01-02T00:00:00.000Z'),
        new Date('2025-01-02T00:00:00.000Z'),
      ),
      new Transaction(
        'tx-10',
        'workspace-a',
        'account-a',
        Money.of(10, 'PLN'),
        TransactionType.Expense,
        [],
        'Coffee shop',
        new Date('2025-01-01T00:00:00.000Z'),
        new Date('2025-01-01T00:00:00.000Z'),
      ),
      new Transaction(
        'tx-other-workspace',
        'workspace-b',
        'account-b',
        Money.of(5, 'PLN'),
        TransactionType.Expense,
        [],
        'Coffee shop',
        new Date('2024-12-31T00:00:00.000Z'),
        new Date('2024-12-31T00:00:00.000Z'),
      ),
    ]);

    const result = await repository.findPaged('workspace-a', {
      page: { page: 1, limit: 10 },
      sort: { field: 'amount', direction: SortDirection.Asc },
      filter: { description: 'coffee' },
    });

    expect(result.data.map((transaction) => transaction.id)).toEqual([
      'tx-10',
      'tx-20',
    ]);
    expect(result.meta).toEqual({
      page: 1,
      limit: 10,
      total: 2,
      totalPages: 1,
    });
  });
});
