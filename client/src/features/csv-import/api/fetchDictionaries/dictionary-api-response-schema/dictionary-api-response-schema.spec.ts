import { describe, expect, it } from 'vitest';

import { dictionaryApiResponseSchema } from '#features/csv-import/api/fetchDictionaries/dictionary-api-response-schema';

describe('dictionaryApiResponseSchema', () => {
  it('accepts all five dictionary groups', () => {
    expect(
      dictionaryApiResponseSchema.safeParse({
        firstNames: ['synthetic-name'],
        surnames: ['synthetic-surname'],
        merchants: ['sample merchant'],
        cities: ['sample city'],
        phrases: ['sample phrase'],
      }).success,
    ).toBe(true);
  });

  it('rejects a dictionary group containing non-string values', () => {
    expect(
      dictionaryApiResponseSchema.safeParse({
        firstNames: ['synthetic-name'],
        surnames: ['synthetic-surname'],
        merchants: [42],
        cities: ['sample city'],
        phrases: ['sample phrase'],
      }).success,
    ).toBe(false);
  });
});
