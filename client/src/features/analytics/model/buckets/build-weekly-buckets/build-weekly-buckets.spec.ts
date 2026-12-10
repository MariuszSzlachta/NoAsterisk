import { describe, expect, it } from 'vitest';

import { buildWeeklyBuckets } from '#features/analytics/model/buckets/build-weekly-buckets';

describe('buildWeeklyBuckets', () => {
  it('creates seven-day buckets and caps the final bucket at the range end', () => {
    expect(
      buildWeeklyBuckets(new Date(2026, 0, 1), new Date(2026, 0, 10)),
    ).toEqual([
      { label: '1.01', start: '2026-01-01', end: '2026-01-07' },
      { label: '8.01', start: '2026-01-08', end: '2026-01-10' },
    ]);
  });

  it('returns no buckets when the range ends before it starts', () => {
    expect(
      buildWeeklyBuckets(new Date(2026, 0, 10), new Date(2026, 0, 1)),
    ).toEqual([]);
  });
});
