import { afterEach, describe, expect, it, vi } from 'vitest';

import { getDateRangeAsDate } from '#features/analytics/model/date-range/get-date-range-as-date';

describe('getDateRangeAsDate', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns date objects for the requested period', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 2, 15, 12));

    const range = getDateRangeAsDate('3m');

    expect(range.from).toBeInstanceOf(Date);
    expect(range.to).toBeInstanceOf(Date);
    expect(range.to.getDate()).toBe(15);
  });
});
