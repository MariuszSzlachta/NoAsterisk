import type { BudgetPeriod } from '#domain/budget/budget-period.vo';
import { getCurrentRange } from '#domain/budget/budget-period.vo/get-current-range';
export const getDaysRemaining = (period: BudgetPeriod, now: Date): number => {
  const { to } = getCurrentRange(period, now);
  const diffMs = to.getTime() - now.getTime();
  if (diffMs <= 0) {
    return 0;
  }

  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
};
