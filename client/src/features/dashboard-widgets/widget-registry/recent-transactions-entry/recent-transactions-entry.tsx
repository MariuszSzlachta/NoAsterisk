import type { BudgetProgressSources } from '#features/dashboard-widgets/model/types';
import { useRecentTransactionsWidget } from '#features/dashboard-widgets/ui/hooks/useRecentTransactionsWidget';
import { RecentTransactionsWidget } from '#features/dashboard-widgets/ui/RecentTransactionsWidget';
import { WidgetLink } from '#features/dashboard-widgets/widget-registry/widget-link';
import { QueryRenderer } from '#shared/ui/QueryRenderer';

export const RecentTransactionsEntry = ({
  transactions,
  categories,
}: BudgetProgressSources): React.JSX.Element => {
  const state = useRecentTransactionsWidget(transactions, categories);

  return (
    <QueryRenderer state={state}>
      {(data) => (
        <RecentTransactionsWidget
          transactions={data}
          title="Ostatnie transakcje"
          action={<WidgetLink to="/transactions">Wszystkie →</WidgetLink>}
        />
      )}
    </QueryRenderer>
  );
};
