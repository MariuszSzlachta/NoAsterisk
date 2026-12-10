import type { BudgetProgressSources } from '#features/dashboard-widgets/model/types';
import { useKpiWidget } from '#features/dashboard-widgets/ui/hooks/useKpiWidget';
import { KpiRowWidget } from '#features/dashboard-widgets/ui/KpiRowWidget';
import { QueryRenderer } from '#shared/ui/QueryRenderer';
import { Skeleton } from '#shared/ui/Skeleton';

export const KpiRowEntry = ({
  transactions,
}: BudgetProgressSources): React.JSX.Element => {
  const state = useKpiWidget(transactions);

  return (
    <QueryRenderer
      state={state}
      skeleton={<Skeleton className="h-24 w-full" />}
    >
      {(items) => <KpiRowWidget items={items} />}
    </QueryRenderer>
  );
};
