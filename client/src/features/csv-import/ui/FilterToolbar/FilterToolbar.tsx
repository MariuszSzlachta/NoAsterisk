import { useCallback, useMemo } from 'react';
import type { DateRange } from 'react-day-picker';
import { useTranslation } from 'react-i18next';

import { formatDateToString } from '#features/csv-import/ui/FilterToolbar/format-date-to-string';
import type { TransactionTypeFilter } from '#features/csv-import/ui/hooks/usePreviewFilters/transaction-type-filter';
import { DateRangePicker } from '#shared/ui/DateRangePicker';
import { FilterTabs, type FilterTab } from '#shared/ui/FilterTabs';

interface FilterToolbarProps {
  readonly typeFilter: TransactionTypeFilter;
  readonly dateFrom: string;
  readonly dateTo: string;
  readonly onTypeChange: (type: TransactionTypeFilter) => void;
  readonly onDateFromChange: (date: string) => void;
  readonly onDateToChange: (date: string) => void;
  readonly incomeCount: number;
  readonly expenseCount: number;
  readonly totalCount: number;
}

export const FilterToolbar = ({
  typeFilter,
  dateFrom,
  dateTo,
  onTypeChange,
  onDateFromChange,
  onDateToChange,
  incomeCount,
  expenseCount,
  totalCount,
}: FilterToolbarProps): React.JSX.Element => {
  const { t } = useTranslation();

  const tabs = useMemo<readonly FilterTab[]>(
    () => [
      { id: 'all', label: t('import.filter.all'), count: totalCount },
      { id: 'income', label: t('import.filter.income'), count: incomeCount },
      { id: 'expense', label: t('import.filter.expense'), count: expenseCount },
    ],
    [expenseCount, incomeCount, t, totalCount],
  );

  const isTransactionTypeFilter = (id: string): id is TransactionTypeFilter =>
    id === 'all' || id === 'income' || id === 'expense';

  const handleTabChange = useCallback(
    (id: string): void => {
      if (isTransactionTypeFilter(id)) {
        onTypeChange(id);
      }
    },
    [onTypeChange],
  );

  // przez getFullYear/getMonth/getDate jako lokalne. W strefach ujemnych granica
  const selectedRange = useMemo<DateRange | undefined>(
    () =>
      dateFrom || dateTo
        ? {
            from: dateFrom ? new Date(dateFrom) : undefined,
            to: dateTo ? new Date(dateTo) : undefined,
          }
        : undefined,
    [dateFrom, dateTo],
  );

  const handleDateRangeChange = useCallback(
    (range: DateRange | undefined): void => {
      onDateFromChange(range?.from ? formatDateToString(range.from) : '');
      onDateToChange(range?.to ? formatDateToString(range.to) : '');
    },
    [onDateFromChange, onDateToChange],
  );

  return (
    <div className="flex items-center gap-4">
      <FilterTabs
        tabs={tabs}
        activeTab={typeFilter}
        onTabChange={handleTabChange}
      />

      <DateRangePicker
        selected={selectedRange}
        onSelect={handleDateRangeChange}
        placeholder={t('import.filter.dateRange')}
      />
    </div>
  );
};
