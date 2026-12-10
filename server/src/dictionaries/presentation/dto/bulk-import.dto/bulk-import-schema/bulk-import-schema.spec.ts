import { describe, expect, it } from '@jest/globals';

import { bulkImportSchema } from '@dictionaries/presentation/dto/bulk-import.dto';

describe('bulkImportSchema', () => {
  it('accepts a supported dictionary type and non-empty values', () => {
    expect(
      bulkImportSchema.parse({ type: 'Merchant', values: ['Coffee shop'] }),
    ).toEqual({ type: 'Merchant', values: ['Coffee shop'] });
  });

  it('rejects empty values, oversized values and unknown fields', () => {
    expect(
      bulkImportSchema.safeParse({ type: 'Merchant', values: [] }).success,
    ).toBe(false);
    expect(
      bulkImportSchema.safeParse({
        type: 'Merchant',
        values: ['a'.repeat(256)],
      }).success,
    ).toBe(false);
    expect(
      bulkImportSchema.safeParse({
        type: 'Merchant',
        values: ['Coffee shop'],
        extra: true,
      }).success,
    ).toBe(false);
  });

  it('rejects unsupported dictionary types', () => {
    expect(
      bulkImportSchema.safeParse({ type: 'Unknown', values: ['Coffee shop'] })
        .success,
    ).toBe(false);
  });
});
