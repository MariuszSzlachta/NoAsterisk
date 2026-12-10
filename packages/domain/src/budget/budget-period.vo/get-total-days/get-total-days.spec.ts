import { describe, it, expect } from 'vitest';
import { getTotalDays } from '#domain/budget/budget-period.vo/get-total-days';
import type { BudgetPeriod } from '#domain/budget/budget-period.vo';
describe('getTotalDays', () => {
  it('returns 30 for monthly period in June', () => {
    const now = new Date(2026, 5, 15); // June 15
    const total = getTotalDays({ type: 'monthly' }, now);

    expect(total).toBe(30); // June 1 00:00 to June 30 23:59:59 ≈ 30 days
  });

  it('returns ~365 for yearly period', () => {
    const now = new Date('2026-06-15');
    const total = getTotalDays({ type: 'yearly' }, now);

    expect(total).toBeGreaterThanOrEqual(364);
    expect(total).toBeLessThanOrEqual(366);
  });

  it('returns correct days for custom period', () => {
    const period: BudgetPeriod = {
      type: 'custom',
      dateFrom: new Date('2026-08-01'),
      dateTo: new Date('2026-08-31'),
    };
    const total = getTotalDays(period, new Date('2026-08-15'));

    expect(total).toBe(30);
  });
});
