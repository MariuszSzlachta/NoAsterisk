import { describe, it, expect } from 'vitest';
import { getDaysElapsed } from '#domain/budget/budget-period.vo/get-days-elapsed';
import type { BudgetPeriod } from '#domain/budget/budget-period.vo';
describe('getDaysElapsed', () => {
  it('returns days since start of period', () => {
    const now = new Date(2026, 5, 15, 12, 0, 0); // June 15 noon
    const elapsed = getDaysElapsed({ type: 'monthly' }, now);

    expect(elapsed).toBe(14); // June 1 to June 15 = 14 full days
  });

  it('returns 0 when now is before period start', () => {
    const period: BudgetPeriod = {
      type: 'custom',
      dateFrom: new Date('2026-09-01'),
      dateTo: new Date('2026-09-30'),
    };
    const now = new Date('2026-08-15');

    expect(getDaysElapsed(period, now)).toBe(0);
  });

  it('returns 0 on first day of period at start', () => {
    const now = new Date(2026, 5, 1, 0, 0, 0); // June 1 midnight
    const elapsed = getDaysElapsed({ type: 'monthly' }, now);

    expect(elapsed).toBe(0);
  });
});
