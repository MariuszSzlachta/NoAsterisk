import { afterEach, describe, expect, it, vi } from 'vitest';

import { getDateRange } from '#features/analytics/model/date-range/get-date-range';

describe('getDateRange', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('serializes the period range as local calendar dates', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 2, 15, 12));

    expect(getDateRange('1m')).toEqual({
      from: '2026-02-13',
      to: '2026-03-15',
    });
  });
});
