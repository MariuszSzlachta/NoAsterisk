import { describe, expect, it } from '@jest/globals';

import { anonymizationConfigSchema } from '@import-profiles/presentation/import-profile.dto/anonymization-config-schema';

describe('anonymizationConfigSchema', () => {
  it('accepts a non-empty field list and supported strategy', () => {
    expect(
      anonymizationConfigSchema.parse({
        fieldsToAnonymize: ['accountNumber'],
        strategy: 'Mask',
      }),
    ).toEqual({ fieldsToAnonymize: ['accountNumber'], strategy: 'Mask' });
  });

  it('rejects empty fields and unsupported strategies', () => {
    expect(
      anonymizationConfigSchema.safeParse({
        fieldsToAnonymize: [],
        strategy: 'Mask',
      }).success,
    ).toBe(false);
    expect(
      anonymizationConfigSchema.safeParse({
        fieldsToAnonymize: ['accountNumber'],
        strategy: 'Encrypt',
      }).success,
    ).toBe(false);
  });
});
