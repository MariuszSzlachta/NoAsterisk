import { describe, expect, it } from 'vitest';

import { computeBudgetStatus } from '#features/budgets/model/compute-budget-status';

describe('computeBudgetStatus', () => {
  it('prioritizes period closure and empty periods', () => {
    expect(computeBudgetStatus(200, 100, 10, 30, 2, true)).toBe(
      'awaitingClosure',
    );
    expect(computeBudgetStatus(0, 100, 0, 30, 0, false)).toBe('newPeriod');
  });

  it('marks spending above the budget as over budget', () => {
    expect(computeBudgetStatus(101, 100, 10, 30, 1, false)).toBe('overBudget');
  });

  it('marks spending ahead of elapsed time as warning', () => {
    expect(computeBudgetStatus(80, 100, 10, 30, 1, false)).toBe('warning');
  });

  it('marks low spending late in the period as surplus', () => {
    expect(computeBudgetStatus(10, 100, 25, 30, 1, false)).toBe('surplus');
  });

  it('keeps spending aligned with elapsed time on track', () => {
    expect(computeBudgetStatus(50, 100, 15, 30, 1, false)).toBe('onTrack');
  });

  it('handles zero limits and zero-length periods without division errors', () => {
    expect(computeBudgetStatus(0, 0, 0, 0, 1, false)).toBe('onTrack');
  });
});
