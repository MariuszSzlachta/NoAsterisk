import { describe, expect, it } from '@jest/globals';

import { createTransactionDtoSchema } from '@transactions/presentation/transaction.dto/create-transaction-dto';

describe('createTransactionDtoSchema', () => {
  it('accepts a valid transaction and defaults categoryIds', () => {
    const result = createTransactionDtoSchema.parse({
      accountId: '00000000-0000-4000-8000-000000000001',
      amount: 25.5,
      currency: 'PLN',
      type: 'expense',
      description: 'Lunch',
      date: '2026-12-08T12:00:00.000Z',
    });

    expect(result.categoryIds).toEqual([]);
    expect(result.date).toEqual(new Date('2026-12-08T12:00:00.000Z'));
  });

  it('rejects invalid and unknown input fields', () => {
    expect(
      createTransactionDtoSchema.safeParse({
        accountId: 'not-a-uuid',
        amount: 0,
        currency: 'PLN',
        type: 'expense',
        categoryIds: [],
        description: '',
        date: 'invalid-date',
        extra: true,
      }).success,
    ).toBe(false);
  });
});
