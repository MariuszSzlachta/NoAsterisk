import { describe, expect, it } from 'vitest';

import { resolveYear } from '#features/csv-import/model/parsing/date-parser/formats/resolve-year';

describe('resolveYear', () => {
  it('maps numeric short years into the supported century', () => {
    expect(resolveYear('24')).toBe(2024);
  });

  it('returns null for a non-numeric year', () => {
    expect(resolveYear('year')).toBeNull();
  });
});
