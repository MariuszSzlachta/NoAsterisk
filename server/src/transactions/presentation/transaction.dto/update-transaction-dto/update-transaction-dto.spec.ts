import { describe, expect, it } from '@jest/globals';

import { updateTransactionDtoSchema } from '@transactions/presentation/transaction.dto/update-transaction-dto';

describe('updateTransactionDtoSchema', () => {
  it('accepts a partial update', () => {
    expect(updateTransactionDtoSchema.parse({ amount: 12 })).toEqual({
      amount: 12,
    });
  });

  it('requires at least one known field', () => {
    expect(updateTransactionDtoSchema.safeParse({}).success).toBe(false);
    expect(updateTransactionDtoSchema.safeParse({ extra: true }).success).toBe(
      false,
    );
  });
});
