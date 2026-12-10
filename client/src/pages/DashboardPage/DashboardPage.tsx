import { COLUMN_SPAN_CLASSES } from '#pages/DashboardPage/column-span-classes';
import { useBudgetsStore } from '#features/budgets';
import { useCategoriesStore } from '#features/categories';
import { WIDGET_REGISTRY } from '#features/dashboard-widgets';
import { useTransactionsStore } from '#features/transactions';

export const DashboardPage = (): React.JSX.Element => {
  const budgets = useBudgetsStore((state) => state.budgets);
  const categories = useCategoriesStore((state) => state.categories);
  const transactions = useTransactionsStore((state) => state.transactions);
  const fullWidth = WIDGET_REGISTRY.filter((w) => w.cols === 4);
  const gridWidgets = WIDGET_REGISTRY.filter((w) => w.cols < 4);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pb-6 lg:h-full lg:flex-none lg:gap-4 lg:overflow-hidden lg:pb-0">
      {fullWidth.map((widget) => (
        <widget.Component
          key={widget.id}
          budgets={budgets}
          categories={categories}
          transactions={transactions}
        />
      ))}
      <div className="grid flex-none grid-cols-1 gap-3 lg:min-h-0 lg:flex-1 lg:grid-cols-4 lg:gap-4 lg:grid-rows-[1.5fr_1.5fr_1.3fr]">
        {gridWidgets.map((widget) => (
          <div
            key={widget.id}
            className={`min-h-0 overflow-visible lg:overflow-hidden ${String(COLUMN_SPAN_CLASSES[widget.cols])}`}
          >
            <widget.Component
              budgets={budgets}
              categories={categories}
              transactions={transactions}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
