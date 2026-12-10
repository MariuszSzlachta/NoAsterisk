import { afterEach, describe, expect, it, vi } from 'vitest';

import { computeDateRange } from '#features/analytics/model/date-range/compute-date-range';

describe('computeDateRange', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('uses the current calendar year for year-to-date', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 5, 15, 12));

    const range = computeDateRange('ytd');

    expect(range.from.getFullYear()).toBe(2026);
    expect(range.from.getMonth()).toBe(0);
    expect(range.from.getDate()).toBe(1);
    expect(range.to.getMonth()).toBe(5);
    expect(range.to.getDate()).toBe(15);
    expect(range.to.getHours()).toBe(0);
  });

  it('subtracts the configured number of days for a rolling period', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 2, 15, 12));

    const range = computeDateRange('1m');

    expect(range.from.getFullYear()).toBe(2026);
    expect(range.from.getMonth()).toBe(1);
    expect(range.from.getDate()).toBe(13);
    expect(range.to.getMonth()).toBe(2);
    expect(range.to.getDate()).toBe(15);
  });
});
