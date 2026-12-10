import { useMemo } from 'react';

import {
  useAnalyticsFilters,
  useAnalyticsQuery,
  type AnalyticsFilters,
  type AnalyticsKpi,
  type AnalyticsSeries,
  type CategoryBreakdownFilters,
} from '#features/analytics';
import {
  useTransactionsStore,
  type StoredTransaction,
} from '#features/transactions';
import type { QueryState } from '#shared/api';

// ─── Types ───────────────────────────────────────────────────────

interface AnalyticsQueryData {
  readonly series: readonly AnalyticsSeries[];
  readonly kpis: readonly AnalyticsKpi[];
}

interface UseAnalyticsPageDataResult {
  readonly transactions: ReadonlyArray<StoredTransaction>;
  readonly filters: AnalyticsFilters;
  readonly setFilters: (filters: AnalyticsFilters) => void;
  readonly state: QueryState<AnalyticsQueryData>;
  readonly breakdownFilters: CategoryBreakdownFilters | undefined;
}

// ─── Hook ────────────────────────────────────────────────────────

export const useAnalyticsPageData = (): UseAnalyticsPageDataResult => {
  const { filters, setFilters } = useAnalyticsFilters();
  const transactions = useTransactionsStore((state) => state.transactions);
  const state = useAnalyticsQuery(filters, transactions);

  const breakdownMetric = filters.metrics.find(
    (value): value is 'expenses' | 'income' =>
      value === 'expenses' || value === 'income',
  );

  const breakdownFilters: CategoryBreakdownFilters | undefined = useMemo(
    () =>
      breakdownMetric !== undefined
        ? {
            metric: breakdownMetric,
            period: filters.period,
            granularity: filters.granularity,
          }
        : undefined,
    [breakdownMetric, filters.period, filters.granularity],
  );

  return {
    filters,
    transactions,
    setFilters,
    state,
    breakdownFilters,
  };
};
