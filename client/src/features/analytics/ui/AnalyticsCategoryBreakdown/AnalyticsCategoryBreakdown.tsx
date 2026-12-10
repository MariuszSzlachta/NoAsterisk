import { useTranslation } from 'react-i18next';
import type { StoredTransaction } from '#model/transaction/types';

import type { CategoryBreakdownFilters } from '#features/analytics/model/types';
import { DRILLDOWN_ID } from '#features/analytics/ui/AnalyticsCategoryBreakdown/drilldown-id';
import { getCategoryColor } from '#features/analytics/ui/AnalyticsCategoryBreakdown/get-category-color';
import { BreakdownListItem } from '#features/analytics/ui/BreakdownListItem';
import { CategoryDrilldown } from '#features/analytics/ui/CategoryDrilldown';
import { useCategoryBreakdown } from '#features/analytics/ui/hooks/useCategoryBreakdown';
import { Card, CardHeader } from '#shared/ui/Card';
import { QueryRenderer } from '#shared/ui/QueryRenderer';

interface AnalyticsCategoryBreakdownProps {
  readonly filters: CategoryBreakdownFilters;
  readonly transactions: ReadonlyArray<StoredTransaction>;
}

export const AnalyticsCategoryBreakdown = ({
  filters,
  transactions,
}: AnalyticsCategoryBreakdownProps): React.JSX.Element => {
  const { t } = useTranslation();
  const {
    state,
    selectedCategoryId,
    createCategoryClickHandler,
    handleDrilldownClose,
  } = useCategoryBreakdown(filters, transactions);

  return (
    <Card className="!p-4 lg:!p-5">
      <CardHeader
        title={
          filters.metric === 'expenses'
            ? t('analytics.breakdown.expensesTitle')
            : t('analytics.breakdown.incomeTitle')
        }
      />
      <QueryRenderer state={state}>
        {(items) => {
          if (items.length === 0) {
            return (
              <p className="px-4 pb-4 text-sm text-muted-foreground">
                {filters.metric === 'expenses'
                  ? t('analytics.breakdown.noExpenses')
                  : t('analytics.breakdown.noIncome')}
              </p>
            );
          }

          const maxAmount = Math.max(...items.map((i) => i.amount), 0);
          const selectedItem = items.find(
            (item) => item.categoryId === selectedCategoryId,
          );

          return (
            <div className="flex flex-col gap-4">
              <ul className="flex flex-col gap-2">
                {items.map((item, index) => (
                  <BreakdownListItem
                    key={item.categoryId}
                    item={item}
                    categoryLabel={t(item.categoryLabelKey)}
                    color={getCategoryColor(index)}
                    maxAmount={maxAmount}
                    isSelected={selectedCategoryId === item.categoryId}
                    drilldownId={DRILLDOWN_ID}
                    onClick={createCategoryClickHandler(item.categoryId)}
                  />
                ))}
              </ul>
              {selectedItem !== undefined ? (
                <CategoryDrilldown
                  id={DRILLDOWN_ID}
                  categoryId={selectedItem.categoryId}
                  categoryLabel={t(selectedItem.categoryLabelKey)}
                  color={getCategoryColor(
                    items.findIndex(
                      (item) => item.categoryId === selectedItem.categoryId,
                    ),
                  )}
                  filters={filters}
                  transactions={transactions}
                  onClose={handleDrilldownClose}
                />
              ) : null}
            </div>
          );
        }}
      </QueryRenderer>
    </Card>
  );
};
