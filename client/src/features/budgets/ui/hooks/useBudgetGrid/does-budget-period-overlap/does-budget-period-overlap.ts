import type { DateRange } from 'react-day-picker';

import { getPeriodRange } from '#features/budgets/model/get-period-range';
import type { BudgetRecord } from '#features/budgets/model/types/budget-record';

export const doesBudgetPeriodOverlap = (
  budget: BudgetRecord,
  range: DateRange,
  now: Date,
): boolean => {
  if (!range.from || !range.to || budget.period === null) {
    return false;
  }

  const { from, to } = getPeriodRange(budget.period, now);
  return from <= range.to && to >= range.from;
};
