import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

import type {
  TransactionFilters,
  TransactionSort,
  TransactionSortField,
  TransactionType,
} from '#features/transactions/model/types';
import { DEFAULT_PAGE } from '#features/transactions/ui/hooks/useTransactionFilters/constants/default-page';
import { DEFAULT_PAGE_SIZE } from '#features/transactions/ui/hooks/useTransactionFilters/constants/default-page-size';
import { DEFAULT_SORT } from '#features/transactions/ui/hooks/useTransactionFilters/constants/default-sort';
import { parseTransactionFilters } from '#features/transactions/ui/hooks/useTransactionFilters/parse-transaction-filters';
import { updateSearchParams } from '#features/transactions/ui/hooks/useTransactionFilters/update-search-params';

// ─── Types ───────────────────────────────────────────────────────

interface UseTransactionFiltersResult {
  readonly filters: TransactionFilters;
  readonly sort: TransactionSort;
  readonly page: number;
  readonly pageSize: number;
  readonly setTypeFilter: (type: TransactionType | undefined) => void;
  readonly setDateRange: (
    from: string | undefined,
    to: string | undefined,
  ) => void;
  readonly setCategoryFilter: (categoryId: string | undefined) => void;
  readonly setSearch: (search: string) => void;
  readonly setPage: (page: number) => void;
  readonly setSort: (
    field: TransactionSortField,
    direction: 'asc' | 'desc',
  ) => void;
  readonly resetFilters: () => void;
}

// ─── Hook ────────────────────────────────────────────────────────

export const useTransactionFilters = (): UseTransactionFiltersResult => {
  const [searchParams, setSearchParams] = useSearchParams();

  const parsedParams = useMemo(
    () => parseTransactionFilters(searchParams),
    [searchParams],
  );
  const { filters, sort } = parsedParams;

  const page = Number(searchParams.get('page')) || DEFAULT_PAGE;
  const pageSize = DEFAULT_PAGE_SIZE;

  const updateParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      setSearchParams((prev) => {
        return updateSearchParams(prev, updates);
      });
    },
    [setSearchParams],
  );

  const setTypeFilter = useCallback(
    (type: TransactionType | undefined) => {
      updateParams({ type, page: undefined });
    },
    [updateParams],
  );

  const setDateRange = useCallback(
    (from: string | undefined, to: string | undefined) => {
      updateParams({ dateFrom: from, dateTo: to, page: undefined });
    },
    [updateParams],
  );

  const setCategoryFilter = useCallback(
    (categoryId: string | undefined) => {
      updateParams({ categoryId, page: undefined });
    },
    [updateParams],
  );

  const setSearch = useCallback(
    (search: string) => {
      updateParams({ search: search || undefined, page: undefined });
    },
    [updateParams],
  );

  const setPage = useCallback(
    (newPage: number) => {
      updateParams({ page: newPage > 1 ? String(newPage) : undefined });
    },
    [updateParams],
  );

  const setSort = useCallback(
    (field: TransactionSortField, direction: 'asc' | 'desc') => {
      const isDefault =
        field === DEFAULT_SORT.field && direction === DEFAULT_SORT.direction;
      updateParams({
        sortBy: isDefault ? undefined : field,
        sortDir: isDefault ? undefined : direction,
        page: undefined,
      });
    },
    [updateParams],
  );

  const resetFilters = useCallback(() => {
    setSearchParams(new URLSearchParams());
  }, [setSearchParams]);

  return {
    filters,
    sort,
    page,
    pageSize,
    setTypeFilter,
    setDateRange,
    setCategoryFilter,
    setSearch,
    setPage,
    setSort,
    resetFilters,
  };
};
