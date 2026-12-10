import type { ComponentType } from 'react';

import type { BudgetProgressSources } from '#features/dashboard-widgets/model/types';

export type WidgetType =
  | 'KpiRow'
  | 'TrendChart'
  | 'CategoryDonut'
  | 'SavingsRate'
  | 'BudgetProgress'
  | 'RecentTransactions'
  | 'RecurringExpenses';

export interface WidgetConfig {
  readonly id: WidgetType;
  readonly cols: 1 | 2 | 3 | 4;
  readonly Component: ComponentType<BudgetProgressSources>;
}
