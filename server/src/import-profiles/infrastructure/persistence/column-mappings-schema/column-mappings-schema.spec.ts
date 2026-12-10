import { columnMappingsSchema } from '@import-profiles/infrastructure/persistence/column-mappings-schema';

describe('columnMappingsSchema', () => {
  it('accepts a complete mapping list', () => {
    expect(
      columnMappingsSchema.safeParse([
        { sourceColumn: 'Date', targetField: 'date', isRequired: true },
      ]).success,
    ).toBe(true);
  });

  it('rejects mapping entries without the required flag', () => {
    expect(
      columnMappingsSchema.safeParse([
        { sourceColumn: 'Date', targetField: 'date' },
      ]).success,
    ).toBe(false);
  });
});
