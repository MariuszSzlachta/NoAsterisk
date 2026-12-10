import type { BudgetProgressSources } from '#features/dashboard-widgets/model/types';
import { useTrendChartWidget } from '#features/dashboard-widgets/ui/hooks/useTrendChartWidget';
import { TrendChartWidget } from '#features/dashboard-widgets/ui/TrendChartWidget';
import { WidgetLink } from '#features/dashboard-widgets/widget-registry/widget-link';
import { QueryRenderer } from '#shared/ui/QueryRenderer';

export const TrendChartEntry = ({
  transactions,
}: BudgetProgressSources): React.JSX.Element => {
  const state = useTrendChartWidget(transactions);

  return (
    <QueryRenderer state={state}>
      {(data) => (
        <TrendChartWidget
          data={data}
          title="Przychody vs Wydatki"
          subtitle="Ostatnie 6 miesięcy"
          action={
            <WidgetLink to="/analytics?metric=income,expenses">
              Analiza →
            </WidgetLink>
          }
        />
      )}
    </QueryRenderer>
  );
};
