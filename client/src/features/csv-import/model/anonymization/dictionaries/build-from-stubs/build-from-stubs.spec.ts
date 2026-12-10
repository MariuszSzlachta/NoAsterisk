import { describe, expect, it } from 'vitest';

import { buildFromStubs } from '#features/csv-import/model/anonymization/dictionaries/build-from-stubs';

describe('buildFromStubs', () => {
  it('loads all five non-empty dictionaries', () => {
    const dictionaries = buildFromStubs();

    expect(dictionaries.firstNames.size).toBeGreaterThan(0);
    expect(dictionaries.surnames.size).toBeGreaterThan(0);
    expect(dictionaries.merchants.size).toBeGreaterThan(0);
    expect(dictionaries.cities.size).toBeGreaterThan(0);
    expect(dictionaries.phrases.size).toBeGreaterThan(0);
  });

  it('normalizes each dictionary according to its lookup convention', () => {
    const dictionaries = buildFromStubs();

    expect(
      [
        ...dictionaries.firstNames,
        ...dictionaries.surnames,
        ...dictionaries.phrases,
      ].every((value) => value === value.toLowerCase()),
    ).toBe(true);
    expect(
      [...dictionaries.merchants, ...dictionaries.cities].every(
        (value) => value === value.toUpperCase(),
      ),
    ).toBe(true);
  });
});
