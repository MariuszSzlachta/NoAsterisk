import { BudgetProgressEntry } from '#features/dashboard-widgets/widget-registry/budget-progress-entry';
import { CategoryDonutEntry } from '#features/dashboard-widgets/widget-registry/category-donut-entry';
import { KpiRowEntry } from '#features/dashboard-widgets/widget-registry/kpi-row-entry';
import { RecentTransactionsEntry } from '#features/dashboard-widgets/widget-registry/recent-transactions-entry';
import { RecurringExpensesEntry } from '#features/dashboard-widgets/widget-registry/recurring-expenses-entry';
import { SavingsRateEntry } from '#features/dashboard-widgets/widget-registry/savings-rate-entry';
import { TrendChartEntry } from '#features/dashboard-widgets/widget-registry/trend-chart-entry';
import type { WidgetConfig } from '#features/dashboard-widgets/widget-registry/types';

export const WIDGET_REGISTRY: ReadonlyArray<WidgetConfig> = [
  { id: 'KpiRow', cols: 4, Component: KpiRowEntry },
  { id: 'TrendChart', cols: 2, Component: TrendChartEntry },
  { id: 'CategoryDonut', cols: 1, Component: CategoryDonutEntry },
  { id: 'SavingsRate', cols: 1, Component: SavingsRateEntry },
  { id: 'BudgetProgress', cols: 2, Component: BudgetProgressEntry },
  {
    id: 'RecentTransactions',
    cols: 2,
    Component: RecentTransactionsEntry,
  },
  {
    id: 'RecurringExpenses',
    cols: 2,
    Component: RecurringExpensesEntry,
  },
];
