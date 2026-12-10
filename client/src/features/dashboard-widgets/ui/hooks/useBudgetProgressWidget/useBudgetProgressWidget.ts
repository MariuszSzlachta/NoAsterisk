import { useBudgetQuery } from '#features/dashboard-widgets/api/useBudgetQuery';
import { mapBudgetDtoToVm } from '#features/dashboard-widgets/model/transformers';
import type {
  BudgetItemVM,
  BudgetProgressSources,
} from '#features/dashboard-widgets/model/types';
import type { QueryState } from '#shared/api';

export const useBudgetProgressWidget = (
  sources: BudgetProgressSources,
): QueryState<readonly BudgetItemVM[]> => {
  const state = useBudgetQuery(sources);
  if (state.status !== 'loaded') {
    return state;
  }

  return { status: 'loaded', data: state.data.map(mapBudgetDtoToVm) };
};
