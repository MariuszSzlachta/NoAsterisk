import type { BudgetProgressSources } from '#features/dashboard-widgets/model/types';
import { CategoryDonutWidget } from '#features/dashboard-widgets/ui/CategoryDonutWidget';
import { useCategoryDonutWidget } from '#features/dashboard-widgets/ui/hooks/useCategoryDonutWidget';
import { WidgetLink } from '#features/dashboard-widgets/widget-registry/widget-link';
import { QueryRenderer } from '#shared/ui/QueryRenderer';

export const CategoryDonutEntry = ({
  transactions,
  categories,
}: BudgetProgressSources): React.JSX.Element => {
  const state = useCategoryDonutWidget(transactions, categories);

  return (
    <QueryRenderer state={state}>
      {(data) => (
        <CategoryDonutWidget
          data={data}
          title="Wydatki wg kategorii"
          subtitle="Bieżący miesiąc"
          action={
            <WidgetLink to="/analytics?metric=expenses">Analiza →</WidgetLink>
          }
        />
      )}
    </QueryRenderer>
  );
};
