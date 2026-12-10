import type { ReactNode } from 'react';

import { LegendRow } from '#features/dashboard-widgets/ui/CategoryDonutWidget/LegendRow';
import { useCategoryLegend } from '#features/dashboard-widgets/ui/CategoryDonutWidget/useCategoryLegend';
import { DASHBOARD_WIDGET_RESPONSIVE_CLASSES } from '#features/dashboard-widgets/ui/constants';
import { CATEGORY_DONUT_WIDGET_CONFIG } from '#features/dashboard-widgets/ui/constants/category-donut-widget-config';
import { PieChart, type ChartDataPoint } from '#shared/adapters/charts';
import { Card, CardHeader } from '#shared/ui/Card';

interface CategoryDonutWidgetProps {
  readonly data: readonly ChartDataPoint[];
  readonly title: string;
  readonly subtitle?: string;
  readonly action?: ReactNode;
}

export const CategoryDonutWidget = ({
  data,
  title,
  subtitle,
  action,
}: CategoryDonutWidgetProps): React.JSX.Element => {
  const legendItems = useCategoryLegend(
    data,
    CATEGORY_DONUT_WIDGET_CONFIG.colors,
  );

  if (data.length === 0) {
    return (
      <Card className={DASHBOARD_WIDGET_RESPONSIVE_CLASSES.header}>
        <CardHeader title={title} subtitle={subtitle} action={action} />
        <p className="py-8 text-center text-sm text-muted-foreground">
          Brak danych o wydatkach
        </p>
      </Card>
    );
  }

  return (
    <Card className={DASHBOARD_WIDGET_RESPONSIVE_CLASSES.header}>
      <CardHeader title={title} subtitle={subtitle} action={action} />
      <div className="flex flex-1 items-center gap-6 lg:justify-center">
        <div className="h-[180px] w-[180px] shrink-0">
          <PieChart
            data={data}
            height={CATEGORY_DONUT_WIDGET_CONFIG.height}
            colors={CATEGORY_DONUT_WIDGET_CONFIG.colors}
          />
        </div>
        <ul className="flex max-h-44 flex-1 flex-col gap-0.5 overflow-y-auto lg:w-[180px] lg:flex-none">
          {legendItems.map((item) => (
            <LegendRow key={item.label} item={item} />
          ))}
        </ul>
      </div>
    </Card>
  );
};
