import type { BudgetPeriod } from '#domain/budget/budget-period.vo';
import { getCurrentRange } from '#domain/budget/budget-period.vo/get-current-range';
export const getDaysElapsed = (period: BudgetPeriod, now: Date): number => {
  const { from } = getCurrentRange(period, now);
  const diffMs = now.getTime() - from.getTime();
  if (diffMs <= 0) {
    return 0;
  }

  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
};
