import type { BudgetPeriod } from '#domain/budget/budget-period.vo';
import { getCurrentRange } from '#domain/budget/budget-period.vo/get-current-range';
export const getTotalDays = (period: BudgetPeriod, now: Date): number => {
  const { from, to } = getCurrentRange(period, now);
  const diffMs = to.getTime() - from.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
};
