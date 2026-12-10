import type { BudgetProgressSources } from '#features/dashboard-widgets/model/types';
import { BudgetProgressWidget } from '#features/dashboard-widgets/ui/BudgetProgressWidget';
import { useBudgetProgressWidget } from '#features/dashboard-widgets/ui/hooks/useBudgetProgressWidget';
import { WidgetLink } from '#features/dashboard-widgets/widget-registry/widget-link';
import { QueryRenderer } from '#shared/ui/QueryRenderer';

export const BudgetProgressEntry = (
  sources: BudgetProgressSources,
): React.JSX.Element => {
  const state = useBudgetProgressWidget(sources);
  const currentMonthLabel = new Date().toLocaleString('pl-PL', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <QueryRenderer state={state}>
      {(data) => (
        <BudgetProgressWidget
          items={data}
          title="Budżety"
          subtitle={currentMonthLabel}
          currency="PLN"
          action={<WidgetLink to="/budgets">Wszystkie →</WidgetLink>}
        />
      )}
    </QueryRenderer>
  );
};
