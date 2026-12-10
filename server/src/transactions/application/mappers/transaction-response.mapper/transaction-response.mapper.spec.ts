import { Money, Transaction, TransactionType } from '@budget/domain';
import { TransactionResponseMapper } from '@transactions/application/mappers/transaction-response.mapper';
import type { TransactionResponseDto } from '@transactions/application/dto/transaction-response';

describe('TransactionResponseMapper', () => {
  it('projects the response fields in the established wire shape', () => {
    const transaction = new Transaction(
      'transaction-1',
      'workspace-1',
      'account-1',
      Money.of(123.45, 'PLN'),
      TransactionType.Expense,
      ['category-1', 'category-2'],
      'Synthetic expense',
      new Date('2026-02-03T04:05:06.000Z'),
      new Date('2026-02-04T05:06:07.000Z'),
      undefined,
      456.78,
    );

    expect(TransactionResponseMapper.toDto(transaction)).toEqual({
      id: 'transaction-1',
      accountId: 'account-1',
      amount: 123.45,
      currency: 'PLN',
      type: 'expense',
      categoryIds: ['category-1', 'category-2'],
      description: 'Synthetic expense',
      date: '2026-02-03T04:05:06.000Z',
      createdAt: '2026-02-04T05:06:07.000Z',
      balance: 456.78,
    });
  });

  it.each([
    [TransactionType.Income, 'income'],
    [TransactionType.Expense, 'expense'],
    [TransactionType.Adjustment, 'adjustment'],
  ] satisfies readonly (readonly [
    TransactionType,
    TransactionResponseDto['type'],
  ])[])('maps %s to its response type', (type, responseType) => {
    const transaction = new Transaction(
      'transaction-1',
      'workspace-1',
      'account-1',
      Money.of(1, 'PLN'),
      type,
      [],
      'Synthetic transaction',
      new Date('2026-02-03T04:05:06.000Z'),
      new Date('2026-02-04T05:06:07.000Z'),
    );

    expect(TransactionResponseMapper.toDto(transaction).type).toBe(
      responseType,
    );
  });
});
