import type { ReactNode } from 'react';

import { DASHBOARD_WIDGET_RESPONSIVE_CLASSES } from '#features/dashboard-widgets/ui/constants';
import { TREND_CHART_OPTIONS } from '#features/dashboard-widgets/ui/TrendChartWidget/chart-options';
import { LineChart, type ChartSeries } from '#shared/adapters/charts';
import { Card, CardHeader } from '#shared/ui/Card';

interface TrendChartWidgetProps {
  readonly data: readonly ChartSeries[];
  readonly title: string;
  readonly subtitle?: string;
  readonly action?: ReactNode;
}

export const TrendChartWidget = ({
  data,
  title,
  subtitle,
  action,
}: TrendChartWidgetProps): React.JSX.Element => (
  <Card className={DASHBOARD_WIDGET_RESPONSIVE_CLASSES.header}>
    <CardHeader title={title} subtitle={subtitle} action={action} />
    <LineChart
      data={data}
      height={260}
      compactOnMobile
      colors={TREND_CHART_OPTIONS.colors}
      showGrid
      showLegend
      axisBottom={TREND_CHART_OPTIONS.axisBottom}
    />
  </Card>
);
