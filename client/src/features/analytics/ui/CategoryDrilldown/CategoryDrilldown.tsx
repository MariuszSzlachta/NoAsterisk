import { useTranslation } from 'react-i18next';
import type { StoredTransaction } from '#model/transaction/types';

import type { CategoryBreakdownFilters } from '#features/analytics/model/types';
import { CategoryDrilldownContent } from '#features/analytics/ui/CategoryDrilldown/CategoryDrilldownContent';
import { useCategoryDrilldown } from '#features/analytics/ui/hooks/useCategoryDrilldown';
import { Button } from '#shared/ui/Button';
import { QueryRenderer } from '#shared/ui/QueryRenderer';

interface CategoryDrilldownProps {
  readonly id: string;
  readonly categoryId: string;
  readonly categoryLabel: string;
  readonly color: string;
  readonly filters: CategoryBreakdownFilters;
  readonly transactions: ReadonlyArray<StoredTransaction>;
  readonly onClose: () => void;
}

export const CategoryDrilldown = ({
  id,
  categoryId,
  categoryLabel,
  color,
  filters,
  transactions,
  onClose,
}: CategoryDrilldownProps): React.JSX.Element => {
  const { t } = useTranslation();
  const state = useCategoryDrilldown(categoryId, filters, transactions);

  return (
    <div
      id={id}
      role="region"
      aria-label={categoryLabel}
      className="rounded-lg border border-border bg-surface-2 p-4"
    >
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-sm font-semibold text-foreground">
          {categoryLabel}
        </h4>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          aria-label={t('analytics.drilldown.close')}
        >
          {t('analytics.drilldown.close')}
        </Button>
      </div>
      <QueryRenderer state={state}>
        {(data) => (
          <CategoryDrilldownContent
            data={data}
            color={color}
            filters={filters}
          />
        )}
      </QueryRenderer>
    </div>
  );
};
