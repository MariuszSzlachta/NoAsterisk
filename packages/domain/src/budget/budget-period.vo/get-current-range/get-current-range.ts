import type { BudgetPeriod } from '#domain/budget/budget-period.vo';
export const getCurrentRange = (
  period: BudgetPeriod,
  now: Date,
): { readonly from: Date; readonly to: Date } => {
  switch (period.type) {
    case 'monthly': {
      const from = new Date(now.getFullYear(), now.getMonth(), 1);
      const to = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0,
        23,
        59,
        59,
        999,
      );
      return { from, to };
    }
    case 'yearly': {
      const from = new Date(now.getFullYear(), 0, 1);
      const to = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
      return { from, to };
    }
    case 'custom': {
      return { from: period.dateFrom, to: period.dateTo };
    }
  }
};
