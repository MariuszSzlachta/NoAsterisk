import { describe, expect, it } from '@jest/globals';

import { createImportProfileSchema } from '@import-profiles/presentation/import-profile.dto/create-import-profile-schema';

describe('createImportProfileSchema', () => {
  it('accepts a complete profile', () => {
    expect(
      createImportProfileSchema.parse({
        name: 'Bank CSV',
        columnMappings: [
          { sourceColumn: 'Date', targetField: 'date', isRequired: true },
        ],
        parserConfig: {
          delimiter: ',',
          hasHeader: true,
          dateFormat: 'yyyy-MM-dd',
          encoding: 'utf-8',
        },
        anonymizationConfig: {
          fieldsToAnonymize: ['accountNumber'],
          strategy: 'Mask',
        },
      }).name,
    ).toBe('Bank CSV');
  });

  it('requires mappings and rejects unknown top-level properties', () => {
    expect(
      createImportProfileSchema.safeParse({
        name: 'Bank CSV',
        columnMappings: [],
        parserConfig: {
          delimiter: ',',
          hasHeader: true,
          dateFormat: 'yyyy-MM-dd',
          encoding: 'utf-8',
        },
        anonymizationConfig: {
          fieldsToAnonymize: ['accountNumber'],
          strategy: 'Mask',
        },
      }).success,
    ).toBe(false);
    expect(
      createImportProfileSchema.safeParse({
        name: 'Bank CSV',
        columnMappings: [
          { sourceColumn: 'Date', targetField: 'date', isRequired: true },
        ],
        parserConfig: {
          delimiter: ',',
          hasHeader: true,
          dateFormat: 'yyyy-MM-dd',
          encoding: 'utf-8',
        },
        anonymizationConfig: {
          fieldsToAnonymize: ['accountNumber'],
          strategy: 'Mask',
        },
        extra: true,
      }).success,
    ).toBe(false);
  });
});
