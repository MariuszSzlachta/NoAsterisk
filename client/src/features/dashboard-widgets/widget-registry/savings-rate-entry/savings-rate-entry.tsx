import type { BudgetProgressSources } from '#features/dashboard-widgets/model/types';
import { useSavingsRateWidget } from '#features/dashboard-widgets/ui/hooks/useSavingsRateWidget';
import { SavingsRateWidget } from '#features/dashboard-widgets/ui/SavingsRateWidget';
import { QueryRenderer } from '#shared/ui/QueryRenderer';

export const SavingsRateEntry = ({
  transactions,
}: BudgetProgressSources): React.JSX.Element => {
  const state = useSavingsRateWidget(transactions);

  return (
    <QueryRenderer state={state}>
      {(data) => (
        <SavingsRateWidget
          data={data}
          title="Stopa oszczędności"
          subtitle="Bieżący miesiąc"
        />
      )}
    </QueryRenderer>
  );
};
