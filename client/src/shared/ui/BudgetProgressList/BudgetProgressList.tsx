import { buildBudgetProgressStyles } from '#shared/ui/BudgetProgressList/build-budget-progress-styles';
import { formatAmount } from '#shared/ui/BudgetProgressList/format-amount';
import { getSpentAmountClass } from '#shared/ui/BudgetProgressList/get-spent-amount-class';
import type { BudgetProgressItem } from '#shared/ui/BudgetProgressList/types';

interface BudgetProgressListProps {
  readonly items: readonly BudgetProgressItem[];
  readonly currency?: string;
}

export const BudgetProgressList = ({
  items,
  currency = 'zł',
}: BudgetProgressListProps): React.JSX.Element => {
  return (
    <div className="flex flex-col gap-4">
      {items.map((item) => {
        const percentage = Math.min(100, (item.spent / item.limit) * 100);
        const styles = buildBudgetProgressStyles(item.color, percentage);

        return (
          <div key={item.label}>
            <div className="mb-1.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-sm"
                  style={styles.colorMarker}
                />
                <span className="text-sm font-medium text-foreground">
                  {item.label}
                </span>
              </div>
              <span className="font-mono text-sm tabular-nums">
                <span className={getSpentAmountClass(item.spent, item.limit)}>
                  {formatAmount(item.spent, currency)}
                </span>
                <span className="text-subtle">
                  {' '}
                  / {formatAmount(item.limit, currency)}
                </span>
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-surface-3">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={styles.progressBar}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
