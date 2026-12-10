import { describe, expect, it } from '@jest/globals';

import { addEntrySchema } from '@dictionaries/presentation/dto/add-entry.dto';

describe('addEntrySchema', () => {
  it('accepts a supported dictionary type and value', () => {
    expect(
      addEntrySchema.parse({ type: 'Merchant', value: 'Coffee shop' }),
    ).toEqual({
      type: 'Merchant',
      value: 'Coffee shop',
    });
  });

  it('rejects empty or oversized values, unsupported types and unknown fields', () => {
    expect(
      addEntrySchema.safeParse({ type: 'Merchant', value: '' }).success,
    ).toBe(false);
    expect(
      addEntrySchema.safeParse({ type: 'Merchant', value: 'a'.repeat(256) })
        .success,
    ).toBe(false);
    expect(
      addEntrySchema.safeParse({ type: 'Unknown', value: 'Value' }).success,
    ).toBe(false);
    expect(
      addEntrySchema.safeParse({
        type: 'Merchant',
        value: 'Value',
        extra: true,
      }).success,
    ).toBe(false);
  });
});
