import { useRecurringExpensesQuery } from '#features/dashboard-widgets/api/useRecurringExpensesQuery';
import { buildRecurringExpensesWidgetViewModel } from '#features/dashboard-widgets/ui/hooks/useRecurringExpensesWidget/build-recurring-expenses-widget-view-model';
import type { RecurringExpensesWidgetVM } from '#features/dashboard-widgets/ui/hooks/useRecurringExpensesWidget/types';
import type { QueryState } from '#shared/api';

export const useRecurringExpensesWidget =
  (): QueryState<RecurringExpensesWidgetVM> => {
    const state = useRecurringExpensesQuery();
    if (state.status !== 'loaded') {
      return state;
    }

    return {
      status: 'loaded',
      data: buildRecurringExpensesWidgetViewModel(state.data),
    };
  };
