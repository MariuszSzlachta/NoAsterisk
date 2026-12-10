import { useRecurringExpensesWidget } from '#features/dashboard-widgets/ui/hooks/useRecurringExpensesWidget';
import { RecurringExpensesWidget } from '#features/dashboard-widgets/ui/RecurringExpensesWidget';
import { WidgetLink } from '#features/dashboard-widgets/widget-registry/widget-link';
import { QueryRenderer } from '#shared/ui/QueryRenderer';

export const RecurringExpensesEntry = (): React.JSX.Element => {
  const state = useRecurringExpensesWidget();

  return (
    <QueryRenderer state={state}>
      {(data) => (
        <RecurringExpensesWidget
          data={data}
          title="Stałe wydatki"
          subtitle="Subskrypcje i opłaty"
          action={
            <WidgetLink to="/transactions?filter=recurring">
              Wszystkie →
            </WidgetLink>
          }
        />
      )}
    </QueryRenderer>
  );
};
