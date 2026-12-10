import { describe, expect, it } from 'vitest';

import type { RecurringExpenseDto } from '#features/dashboard-widgets/api/useRecurringExpensesQuery';
import { buildRecurringExpensesWidgetViewModel } from '#features/dashboard-widgets/ui/hooks/useRecurringExpensesWidget/build-recurring-expenses-widget-view-model';

describe('buildRecurringExpensesWidgetViewModel', () => {
  it('sorts by monthly cost, displays the five highest costs, and totals all expenses', () => {
    const expenses: readonly RecurringExpenseDto[] = [
      { id: 'yearly', name: 'Roczny', amount: 600, cycle: 'yearly' },
      { id: 'monthly', name: 'Miesięczny', amount: 150, cycle: 'monthly' },
      { id: 'small-1', name: 'Mały 1', amount: 20, cycle: 'monthly' },
      { id: 'small-2', name: 'Mały 2', amount: 30, cycle: 'monthly' },
      { id: 'small-3', name: 'Mały 3', amount: 40, cycle: 'monthly' },
      { id: 'small-4', name: 'Mały 4', amount: 50, cycle: 'monthly' },
      { id: 'small-5', name: 'Mały 5', amount: 10, cycle: 'monthly' },
    ];

    expect(buildRecurringExpensesWidgetViewModel(expenses)).toEqual({
      items: [
        {
          id: 'monthly',
          name: 'Miesięczny',
          amount: '150,00 zł',
          cycle: 'mies.',
        },
        { id: 'yearly', name: 'Roczny', amount: '600,00 zł', cycle: 'rocznie' },
        { id: 'small-4', name: 'Mały 4', amount: '50,00 zł', cycle: 'mies.' },
        { id: 'small-3', name: 'Mały 3', amount: '40,00 zł', cycle: 'mies.' },
        { id: 'small-2', name: 'Mały 2', amount: '30,00 zł', cycle: 'mies.' },
      ],
      total: '350,00 zł',
    });
  });

  it('returns an empty list and a zero total for no expenses', () => {
    expect(buildRecurringExpensesWidgetViewModel([])).toEqual({
      items: [],
      total: '0,00 zł',
    });
  });
});
