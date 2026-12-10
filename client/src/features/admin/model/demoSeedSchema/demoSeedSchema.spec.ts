import { describe, expect, it } from 'vitest';

import { demoSeedSchema } from '#features/admin/model/demoSeedSchema';

describe('demoSeedSchema', () => {
  it.each([1, 300])('accepts a count of %i', (count) => {
    expect(
      demoSeedSchema.safeParse({ year: 2026, month: 11, count }).success,
    ).toBe(true);
  });

  it.each([0, 301, 1.5])('rejects a count of %s', (count) => {
    expect(
      demoSeedSchema.safeParse({ year: 2026, month: 11, count }).success,
    ).toBe(false);
  });

  it.each([
    { year: 0, month: 11 },
    { year: 2026, month: 13 },
  ])('rejects an invalid period %o', (period) => {
    expect(demoSeedSchema.safeParse({ ...period, count: 1 }).success).toBe(
      false,
    );
  });
});
