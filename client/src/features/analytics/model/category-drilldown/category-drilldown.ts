import type { StoredTransaction } from '#model/transaction/types';

import { buildMonthlyTrend } from '#features/analytics/model/category-drilldown/build-monthly-trend';
import { matchesCategory } from '#features/analytics/model/category-drilldown/matches-category';
import { matchesMetric } from '#features/analytics/model/category-drilldown/matches-metric';
import { MAX_TRANSACTIONS } from '#features/analytics/model/category-drilldown/max-transactions';
import type {
  CategoryBreakdownFilters,
  CategoryDrilldownData,
  CategoryDrilldownTransaction,
} from '#features/analytics/model/types';

// ─── Public API ──────────────────────────────────────────────────

/**
 * Computes drilldown data for a specific category:
 * - 6-month trend chart series (respects dateRange and metric)
 * - Most recent transactions (max 10)
 *
 * @param now - Current date for trend calculation (injected for testability).
 */
export const computeCategoryDrilldown = (
  transactions: readonly StoredTransaction[],
  categoryId: string,
  dateRange: { readonly from: string; readonly to: string },
  metric: CategoryBreakdownFilters['metric'],
  now: Date = new Date(),
): CategoryDrilldownData => {
  const categoryTransactions = transactions.filter(
    (tx) =>
      tx.date >= dateRange.from &&
      tx.date <= dateRange.to &&
      matchesCategory(tx, categoryId) &&
      matchesMetric(tx, metric),
  );

  const trend = buildMonthlyTrend(
    transactions,
    categoryId,
    dateRange,
    metric,
    now,
  );

  const recentTransactions: readonly CategoryDrilldownTransaction[] = [
    ...categoryTransactions,
  ]
    .toSorted((a, b) => b.date.localeCompare(a.date))
    .slice(0, MAX_TRANSACTIONS)
    .map((tx) => ({
      id: tx.id,
      title: tx.description,
      amount: Math.abs(tx.amount),
      date: tx.date,
    }));

  return { trend, transactions: recentTransactions };
};
