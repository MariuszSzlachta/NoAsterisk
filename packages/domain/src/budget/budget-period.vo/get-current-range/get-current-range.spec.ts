import { describe, it, expect } from 'vitest';
import { getCurrentRange } from '#domain/budget/budget-period.vo/get-current-range';
import type { BudgetPeriod } from '#domain/budget/budget-period.vo';
describe('getCurrentRange', () => {
  describe('monthly', () => {
    it('returns first and last day of current month', () => {
      const now = new Date('2026-06-15T12:00:00.000Z');
      const { from, to } = getCurrentRange({ type: 'monthly' }, now);

      expect(from.getFullYear()).toBe(2026);
      expect(from.getMonth()).toBe(5); // June
      expect(from.getDate()).toBe(1);
      expect(to.getFullYear()).toBe(2026);
      expect(to.getMonth()).toBe(5); // June
      expect(to.getDate()).toBe(30); // June has 30 days
    });

    it('handles February correctly', () => {
      const now = new Date('2026-02-14T12:00:00.000Z');
      const { from, to } = getCurrentRange({ type: 'monthly' }, now);

      expect(from.getDate()).toBe(1);
      expect(to.getDate()).toBe(28); // 2026 is not a leap year
    });

    it('handles December correctly', () => {
      const now = new Date('2026-12-25T12:00:00.000Z');
      const { from, to } = getCurrentRange({ type: 'monthly' }, now);

      expect(from.getMonth()).toBe(11);
      expect(from.getDate()).toBe(1);
      expect(to.getMonth()).toBe(11);
      expect(to.getDate()).toBe(31);
    });
  });

  describe('yearly', () => {
    it('returns Jan 1 to Dec 31 of current year', () => {
      const now = new Date('2026-08-13T12:00:00.000Z');
      const { from, to } = getCurrentRange({ type: 'yearly' }, now);

      expect(from.getFullYear()).toBe(2026);
      expect(from.getMonth()).toBe(0);
      expect(from.getDate()).toBe(1);
      expect(to.getFullYear()).toBe(2026);
      expect(to.getMonth()).toBe(11);
      expect(to.getDate()).toBe(31);
    });
  });

  describe('custom', () => {
    it('returns the exact dates specified', () => {
      const dateFrom = new Date('2026-07-01');
      const dateTo = new Date('2026-08-31');
      const period: BudgetPeriod = { type: 'custom', dateFrom, dateTo };

      const { from, to } = getCurrentRange(period, new Date());

      expect(from).toBe(dateFrom);
      expect(to).toBe(dateTo);
    });
  });
});
