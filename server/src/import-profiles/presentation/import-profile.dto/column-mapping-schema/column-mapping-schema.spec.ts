import { describe, expect, it } from '@jest/globals';

import { columnMappingSchema } from '@import-profiles/presentation/import-profile.dto/column-mapping-schema';

describe('columnMappingSchema', () => {
  it('accepts a complete mapping', () => {
    expect(
      columnMappingSchema.parse({
        sourceColumn: 'Date',
        targetField: 'date',
        isRequired: true,
      }),
    ).toEqual({ sourceColumn: 'Date', targetField: 'date', isRequired: true });
  });

  it('rejects empty names and unknown properties', () => {
    expect(
      columnMappingSchema.safeParse({
        sourceColumn: '',
        targetField: 'date',
        isRequired: true,
      }).success,
    ).toBe(false);
    expect(
      columnMappingSchema.safeParse({
        sourceColumn: 'Date',
        targetField: 'date',
        isRequired: true,
        extra: true,
      }).success,
    ).toBe(false);
  });
});
