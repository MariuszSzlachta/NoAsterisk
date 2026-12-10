import { describe, expect, it } from 'vitest';

import { buildDailyBuckets } from '#features/analytics/model/buckets/build-daily-buckets';

describe('buildDailyBuckets', () => {
  it('creates one inclusive bucket for each day in the range', () => {
    expect(
      buildDailyBuckets(new Date(2026, 0, 1), new Date(2026, 0, 3)),
    ).toEqual([
      { label: '1.01', start: '2026-01-01', end: '2026-01-01' },
      { label: '2.01', start: '2026-01-02', end: '2026-01-02' },
      { label: '3.01', start: '2026-01-03', end: '2026-01-03' },
    ]);
  });

  it('returns no buckets when the range ends before it starts', () => {
    expect(
      buildDailyBuckets(new Date(2026, 0, 3), new Date(2026, 0, 1)),
    ).toEqual([]);
  });
});
