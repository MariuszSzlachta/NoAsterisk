import { useState } from 'react';
import type { StoredTransaction } from '#model/transaction/types';

import { useCategoryBreakdownQuery } from '#features/analytics/api/useCategoryBreakdownQuery';
import type {
  CategoryBreakdownFilters,
  CategoryBreakdownItem,
} from '#features/analytics/model/types';
import type { QueryState } from '#shared/api';

interface UseCategoryBreakdownResult {
  readonly state: QueryState<readonly CategoryBreakdownItem[]>;
  readonly selectedCategoryId: string | undefined;
  readonly createCategoryClickHandler: (categoryId: string) => () => void;
  readonly handleDrilldownClose: () => void;
}

export const useCategoryBreakdown = (
  filters: CategoryBreakdownFilters,
  transactions: ReadonlyArray<StoredTransaction>,
): UseCategoryBreakdownResult => {
  const state = useCategoryBreakdownQuery(filters, transactions);
  const [selection, setSelection] = useState<{
    readonly categoryId: string;
    readonly metric: CategoryBreakdownFilters['metric'];
    readonly period: CategoryBreakdownFilters['period'];
    readonly granularity: CategoryBreakdownFilters['granularity'];
  }>();
  const selectionMatchesFilters =
    selection?.metric === filters.metric &&
    selection.period === filters.period &&
    selection.granularity === filters.granularity;
  const selectedCategoryId = selectionMatchesFilters
    ? selection.categoryId
    : undefined;

  const createCategoryClickHandler = (categoryId: string) => (): void => {
    setSelection((currentSelection) => {
      const currentCategoryId =
        currentSelection?.metric === filters.metric &&
        currentSelection.period === filters.period &&
        currentSelection.granularity === filters.granularity
          ? currentSelection.categoryId
          : undefined;

      if (currentCategoryId === categoryId) {
        return undefined;
      }

      return {
        categoryId,
        metric: filters.metric,
        period: filters.period,
        granularity: filters.granularity,
      };
    });
  };

  const handleDrilldownClose = (): void => {
    setSelection(undefined);
  };

  return {
    state,
    selectedCategoryId,
    createCategoryClickHandler,
    handleDrilldownClose,
  };
};
