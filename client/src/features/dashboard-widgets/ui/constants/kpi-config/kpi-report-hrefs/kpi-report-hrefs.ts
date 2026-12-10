import type { KpiId } from '#features/dashboard-widgets/model/types';

export const KPI_REPORT_HREFS: Record<KpiId, string> = {
  balance: '/analytics?metric=balance',
  income: '/analytics?metric=income',
  expenses: '/analytics?metric=expenses',
  savings: '/analytics?metric=savings',
};
