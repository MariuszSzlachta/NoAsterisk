import { describe, expect, it } from 'vitest';

import { buildMonthlyBuckets } from '#features/analytics/model/buckets/build-monthly-buckets';

describe('buildMonthlyBuckets', () => {
  it('creates full calendar-month buckets across a year boundary', () => {
    expect(
      buildMonthlyBuckets(new Date(2025, 11, 15), new Date(2026, 1, 2)),
    ).toEqual([
      { label: 'months.dec:25', start: '2025-12-01', end: '2025-12-31' },
      { label: 'months.jan:26', start: '2026-01-01', end: '2026-01-31' },
      { label: 'months.feb:26', start: '2026-02-01', end: '2026-02-28' },
    ]);
  });

  it('uses the last day of February in a leap year', () => {
    expect(
      buildMonthlyBuckets(new Date(2024, 1, 12), new Date(2024, 1, 20)),
    ).toEqual([
      { label: 'months.feb:24', start: '2024-02-01', end: '2024-02-29' },
    ]);
  });
});
