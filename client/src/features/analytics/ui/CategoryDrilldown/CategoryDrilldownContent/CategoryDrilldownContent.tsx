import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { getXAxisTickValues } from '#features/analytics/model/getXAxisTickValues';
import { localizeChartSeriesLabels } from '#features/analytics/model/localizeChartSeriesLabels';
import type {
  CategoryBreakdownFilters,
  CategoryDrilldownData,
} from '#features/analytics/model/types';
import { TREND_HEIGHT } from '#features/analytics/ui/CategoryDrilldown/trend-height';
import { TransactionRow } from '#features/analytics/ui/TransactionRow';
import { LineChart } from '#shared/adapters/charts';

interface CategoryDrilldownContentProps {
  readonly data: CategoryDrilldownData;
  readonly color: string;
  readonly filters: CategoryBreakdownFilters;
}

export const CategoryDrilldownContent = ({
  data,
  color,
  filters,
}: CategoryDrilldownContentProps): React.JSX.Element => {
  const { t } = useTranslation();
  const chartSeries = useMemo(
    () => localizeChartSeriesLabels([data.trend], t),
    [data.trend, t],
  );
  const chartColors = useMemo(() => [color], [color]);
  const axisBottom = useMemo(
    () => ({ label: '', tickValues: getXAxisTickValues(chartSeries, 6) }),
    [chartSeries],
  );

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="mb-2 text-xs text-muted-foreground">
          {t('analytics.drilldown.trendTitle')}
        </p>
        <LineChart
          data={chartSeries}
          height={TREND_HEIGHT}
          colors={chartColors}
          axisBottom={axisBottom}
          xAxisLastTickOffset={6}
        />
      </div>
      <div>
        <p className="mb-2 text-xs text-muted-foreground">
          {t('analytics.drilldown.transactionsTitle')}
        </p>
        <ul className="divide-y divide-border">
          {data.transactions.map((transaction) => (
            <TransactionRow
              key={transaction.id}
              transaction={transaction}
              isExpense={filters.metric === 'expenses'}
              color={color}
            />
          ))}
        </ul>
      </div>
    </div>
  );
};
