import type { StoredTransaction } from '#model/transaction/types';

import { useSavingsRateQuery } from '#features/dashboard-widgets/api/useSavingsRateQuery';
import { buildSavingsRateWidgetViewModel } from '#features/dashboard-widgets/ui/hooks/useSavingsRateWidget/build-savings-rate-widget-view-model';
import type { SavingsRateVM } from '#features/dashboard-widgets/ui/hooks/useSavingsRateWidget/types';
import type { QueryState } from '#shared/api';

export const useSavingsRateWidget = (
  transactions: ReadonlyArray<StoredTransaction>,
): QueryState<SavingsRateVM> => {
  const state = useSavingsRateQuery(transactions);
  if (state.status !== 'loaded') {
    return state;
  }

  return {
    status: 'loaded',
    data: buildSavingsRateWidgetViewModel(state.data),
  };
};
