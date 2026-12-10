import { Money, Transaction, TransactionType } from '@budget/domain';
import type { TransactionRecord } from '@transactions/infrastructure/transaction.record';
import { TransactionMapper } from '@transactions/infrastructure/transaction.mapper';

describe('TransactionMapper', () => {
  it('maps a persistence record to a domain transaction', () => {
    const record: TransactionRecord = {
      id: 'transaction-1',
      workspace_id: 'workspace-1',
      account_id: 'account-1',
      amount: 125.5,
      currency: 'pln',
      type: TransactionType.Expense,
      category_ids: ['category-1'],
      description: 'Groceries',
      date: '2025-03-04T05:06:07.000Z',
      created_at: '2025-03-05T05:06:07.000Z',
      content_hash: 'content-hash-1',
      balance: 825.25,
    };

    expect(TransactionMapper.toDomain(record)).toEqual(
      new Transaction(
        'transaction-1',
        'workspace-1',
        'account-1',
        Money.of(125.5, 'PLN'),
        TransactionType.Expense,
        ['category-1'],
        'Groceries',
        new Date('2025-03-04T05:06:07.000Z'),
        new Date('2025-03-05T05:06:07.000Z'),
        'content-hash-1',
        825.25,
      ),
    );
  });

  it('rejects a persistence record with an unsupported transaction type', () => {
    const record: TransactionRecord = {
      id: 'transaction-1',
      workspace_id: 'workspace-1',
      account_id: 'account-1',
      amount: 125.5,
      currency: 'PLN',
      type: 'Transfer',
      category_ids: [],
      description: 'Unsupported type',
      date: '2025-03-04T05:06:07.000Z',
      created_at: '2025-03-05T05:06:07.000Z',
    };

    expect(() => TransactionMapper.toDomain(record)).toThrow(
      'Invalid transaction type in persistence: Transfer',
    );
  });

  it('maps a domain transaction to a persistence record', () => {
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
    );

    expect(TransactionMapper.toPersistence(transaction)).toEqual({
      id: 'transaction-1',
      workspace_id: 'workspace-1',
      account_id: 'account-1',
      amount: 125.5,
      currency: 'PLN',
      type: TransactionType.Expense,
      category_ids: ['category-1'],
      description: 'Groceries',
      date: '2025-03-04T05:06:07.000Z',
      created_at: '2025-03-05T05:06:07.000Z',
      content_hash: 'content-hash-1',
      balance: 825.25,
    });
  });
});
