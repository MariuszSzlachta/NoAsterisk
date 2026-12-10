import { describe, expect, it } from '@jest/globals';

import { transactionQueryDtoSchema } from '@transactions/presentation/transaction.dto/transaction-query-dto';

describe('transactionQueryDtoSchema', () => {
  it('applies defaults and transforms a single category id to an array', () => {
    const result = transactionQueryDtoSchema.parse({
      categoryIds: '00000000-0000-4000-8000-000000000001',
    });

    expect(result).toMatchObject({
      page: 1,
      limit: 20,
      sortBy: 'date',
      sortDir: 'desc',
      categoryIds: ['00000000-0000-4000-8000-000000000001'],
    });
  });

  it('preserves multiple category ids and rejects out-of-range pagination', () => {
    expect(
      transactionQueryDtoSchema.parse({
        categoryIds: [
          '00000000-0000-4000-8000-000000000001',
          '00000000-0000-4000-8000-000000000002',
        ],
      }).categoryIds,
    ).toHaveLength(2);
    expect(transactionQueryDtoSchema.safeParse({ page: 0 }).success).toBe(
      false,
    );
  });
});
