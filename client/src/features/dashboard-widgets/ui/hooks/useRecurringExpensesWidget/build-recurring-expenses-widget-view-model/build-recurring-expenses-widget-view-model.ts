import type { RecurringExpenseDto } from '#features/dashboard-widgets/api/useRecurringExpensesQuery';
import {
  formatAmount,
  toMonthlyAmount,
} from '#features/dashboard-widgets/model/transformers';
import type { RecurringExpensesWidgetVM } from '#features/dashboard-widgets/ui/hooks/useRecurringExpensesWidget/types';

export const buildRecurringExpensesWidgetViewModel = (
  expenses: readonly RecurringExpenseDto[],
): RecurringExpensesWidgetVM => {
  const cycleLabels: Readonly<Record<string, string>> = {
    monthly: 'mies.',
    yearly: 'rocznie',
  };
  const maxItems = 5;
  const sorted = [...expenses].toSorted(
    (first, second) =>
      toMonthlyAmount(second.amount, second.cycle) -
      toMonthlyAmount(first.amount, first.cycle),
  );
  const items = sorted.slice(0, maxItems).map((expense) => ({
    id: expense.id,
    name: expense.name,
    amount: formatAmount(expense.amount),
    cycle: cycleLabels[expense.cycle] ?? expense.cycle,
  }));
  const monthlyTotal = expenses.reduce(
    (sum, expense) => sum + toMonthlyAmount(expense.amount, expense.cycle),
    0,
  );

  return { items, total: formatAmount(monthlyTotal) };
};
