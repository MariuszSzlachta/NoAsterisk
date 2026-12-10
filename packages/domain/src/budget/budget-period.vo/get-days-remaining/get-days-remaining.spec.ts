import { describe, it, expect } from 'vitest';
import { getDaysRemaining } from '#domain/budget/budget-period.vo/get-days-remaining';
import type { BudgetPeriod } from '#domain/budget/budget-period.vo';
describe('getDaysRemaining', () => {
  it('returns days until end of monthly period', () => {
    const now = new Date(2026, 5, 15, 12, 0, 0); // June 15
    const remaining = getDaysRemaining({ type: 'monthly' }, now);

    // June has 30 days, now is 15th at noon → ~15 days remaining
    expect(remaining).toBeGreaterThan(14);
    expect(remaining).toBeLessThanOrEqual(16);
  });

  it('returns 0 when period has ended', () => {
    const period: BudgetPeriod = {
      type: 'custom',
      dateFrom: new Date('2026-01-01'),
      dateTo: new Date('2026-01-31'),
    };
    const now = new Date('2026-02-15');

    expect(getDaysRemaining(period, now)).toBe(0);
  });

  it('returns positive for future end date', () => {
    const period: BudgetPeriod = {
      type: 'custom',
      dateFrom: new Date('2026-08-01'),
      dateTo: new Date('2026-08-31'),
    };
    const now = new Date('2026-08-13T12:00:00.000Z');

    const remaining = getDaysRemaining(period, now);
    expect(remaining).toBeGreaterThan(0);
    expect(remaining).toBeLessThanOrEqual(18);
  });
});
