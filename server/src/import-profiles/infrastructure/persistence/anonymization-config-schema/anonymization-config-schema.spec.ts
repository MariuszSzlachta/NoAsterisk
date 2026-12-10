import { anonymizationConfigSchema } from '@import-profiles/infrastructure/persistence/anonymization-config-schema';

describe('anonymizationConfigSchema', () => {
  it('accepts a list of anonymized fields and a strategy label', () => {
    expect(
      anonymizationConfigSchema.safeParse({
        fieldsToAnonymize: ['title'],
        strategy: 'Hash',
      }).success,
    ).toBe(true);
  });

  it('rejects non-string anonymized field names', () => {
    expect(
      anonymizationConfigSchema.safeParse({
        fieldsToAnonymize: [1],
        strategy: 'Hash',
      }).success,
    ).toBe(false);
  });
});
