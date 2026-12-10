import { describe, expect, it } from '@jest/globals';

import { parserConfigSchema } from '@import-profiles/presentation/import-profile.dto/parser-config-schema';

describe('parserConfigSchema', () => {
  it('accepts a complete parser configuration', () => {
    expect(
      parserConfigSchema.parse({
        delimiter: ',',
        hasHeader: true,
        dateFormat: 'yyyy-MM-dd',
        encoding: 'utf-8',
      }),
    ).toEqual({
      delimiter: ',',
      hasHeader: true,
      dateFormat: 'yyyy-MM-dd',
      encoding: 'utf-8',
    });
  });

  it('rejects an empty delimiter and unknown properties', () => {
    expect(
      parserConfigSchema.safeParse({
        delimiter: '',
        hasHeader: true,
        dateFormat: 'yyyy-MM-dd',
        encoding: 'utf-8',
      }).success,
    ).toBe(false);
    expect(
      parserConfigSchema.safeParse({
        delimiter: ',',
        hasHeader: true,
        dateFormat: 'yyyy-MM-dd',
        encoding: 'utf-8',
        extra: true,
      }).success,
    ).toBe(false);
  });
});
