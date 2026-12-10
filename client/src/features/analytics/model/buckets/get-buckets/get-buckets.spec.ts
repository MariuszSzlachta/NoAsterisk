import { describe, expect, it } from 'vitest';

import { getBuckets } from '#features/analytics/model/buckets/get-buckets';

describe('getBuckets', () => {
  const from = new Date(2026, 0, 1);
  const to = new Date(2026, 0, 8);

  it('uses daily granularity for one bucket per date', () => {
    expect(getBuckets(from, to, 'daily')).toHaveLength(8);
  });

  it('uses weekly granularity for seven-day buckets', () => {
    expect(getBuckets(from, to, 'weekly')).toHaveLength(2);
  });

  it('uses monthly granularity for calendar-month buckets', () => {
    expect(getBuckets(from, to, 'monthly')).toEqual([
      { label: 'months.jan:26', start: '2026-01-01', end: '2026-01-31' },
    ]);
  });
});
