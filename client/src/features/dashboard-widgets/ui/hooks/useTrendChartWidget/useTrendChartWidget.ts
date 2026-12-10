import type { StoredTransaction } from '#model/transaction/types';

import { useTrendQuery } from '#features/dashboard-widgets/api/useTrendQuery';
import type { ChartSeries } from '#shared/adapters/charts';
import type { QueryState } from '#shared/api';

export const useTrendChartWidget = (
  transactions: ReadonlyArray<StoredTransaction>,
): QueryState<readonly ChartSeries[]> => {
  const state = useTrendQuery(transactions);
  if (state.status !== 'loaded') {
    return state;
  }

  return { status: 'loaded', data: state.data };
};
