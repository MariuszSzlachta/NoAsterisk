import { describe, it, expect } from 'vitest';
import { validateBudgetPeriod } from '#domain/budget/budget-period.vo/validate-budget-period';
import type { BudgetPeriod } from '#domain/budget/budget-period.vo';
describe('validateBudgetPeriod', () => {
  it('accepts monthly period', () => {
    expect(() => {
      validateBudgetPeriod({ type: 'monthly' });
    }).not.toThrow();
  });

  it('accepts yearly period', () => {
    expect(() => {
      validateBudgetPeriod({ type: 'yearly' });
    }).not.toThrow();
  });

  it('accepts valid custom period', () => {
    const period: BudgetPeriod = {
      type: 'custom',
      dateFrom: new Date('2026-07-01'),
      dateTo: new Date('2026-08-31'),
    };
    expect(() => {
      validateBudgetPeriod(period);
    }).not.toThrow();
  });

  it('throws when custom period dateFrom equals dateTo', () => {
    const sameDate = new Date('2026-07-01');
    const period: BudgetPeriod = {
      type: 'custom',
      dateFrom: sameDate,
      dateTo: sameDate,
    };
    expect(() => {
      validateBudgetPeriod(period);
    }).toThrow('Budget custom period dateFrom must be before dateTo');
  });

  it('throws when custom period dateFrom is after dateTo', () => {
    const period: BudgetPeriod = {
      type: 'custom',
      dateFrom: new Date('2026-09-01'),
      dateTo: new Date('2026-07-01'),
    };
    expect(() => {
      validateBudgetPeriod(period);
    }).toThrow('Budget custom period dateFrom must be before dateTo');
  });
});
