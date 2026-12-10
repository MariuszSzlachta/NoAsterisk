import { describe, expect, it } from 'vitest';

import { computeNextPeriod } from '#features/budgets/model/compute-next-period';

describe('computeNextPeriod', () => {
  it('keeps monthly and yearly period types unchanged', () => {
    expect(computeNextPeriod({ type: 'monthly' })).toEqual({ type: 'monthly' });
    expect(computeNextPeriod({ type: 'yearly' })).toEqual({ type: 'yearly' });
  });

  it('moves a custom period forward by the same number of days', () => {
    expect(
      computeNextPeriod({
        type: 'custom',
        dateFrom: '2026-03-01',
        dateTo: '2026-03-31',
      }),
    ).toEqual({
      type: 'custom',
      dateFrom: '2026-04-01',
      dateTo: '2026-05-01',
    });
  });
});
