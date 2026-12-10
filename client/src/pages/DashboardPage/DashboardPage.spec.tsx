import { render, screen } from '@testing-library/react';
import type { CategoryInfo } from '#model/category/types';
import type { StoredTransaction } from '#model/transaction/types';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DashboardPage } from '#pages/DashboardPage';
import type {
  BudgetProgressSources,
  DashboardBudgetRecord,
} from '#features/dashboard-widgets';

const mocks = vi.hoisted(() => ({
  useBudgetsStore:
    vi.fn<
      (
        selector: (state: {
          readonly budgets: ReadonlyArray<DashboardBudgetRecord>;
        }) => ReadonlyArray<DashboardBudgetRecord>,
      ) => ReadonlyArray<DashboardBudgetRecord>
    >(),
  useCategoriesStore:
    vi.fn<
      (
        selector: (state: {
          readonly categories: ReadonlyArray<CategoryInfo>;
        }) => ReadonlyArray<CategoryInfo>,
      ) => ReadonlyArray<CategoryInfo>
    >(),
  useTransactionsStore:
    vi.fn<
      (
        selector: (state: {
          readonly transactions: ReadonlyArray<StoredTransaction>;
        }) => ReadonlyArray<StoredTransaction>,
      ) => ReadonlyArray<StoredTransaction>
    >(),
  FullWidthWidget:
    vi.fn<(sources: BudgetProgressSources) => React.JSX.Element>(),
  GridWidget: vi.fn<(sources: BudgetProgressSources) => React.JSX.Element>(),
}));

const BUDGETS: ReadonlyArray<DashboardBudgetRecord> = [
  {
    id: 'budget-1',
    name: 'Groceries',
    budgetType: 'standard',
    isArchived: false,
    limitAmount: 500,
    color: 'green',
  },
];
const TRANSACTIONS: ReadonlyArray<StoredTransaction> = [
  {
    id: 'transaction-1',
    date: '2026-01-02',
    description: 'Market',
    amount: -20,
    currency: 'PLN',
    contentHash: 'hash-1',
    batchId: 'batch-1',
    importedAt: '2026-01-02T00:00:00.000Z',
  },
];
const CATEGORIES: ReadonlyArray<CategoryInfo> = [
  { id: 'cat-food', label: 'Food', color: 'green' },
];

vi.mock('#features/budgets', () => ({
  useBudgetsStore: mocks.useBudgetsStore,
}));

vi.mock('#features/transactions', () => ({
  useTransactionsStore: mocks.useTransactionsStore,
}));
vi.mock('#features/categories', () => ({
  useCategoriesStore: mocks.useCategoriesStore,
}));

vi.mock('#features/dashboard-widgets', () => ({
  WIDGET_REGISTRY: [
    { id: 'full', cols: 4, Component: mocks.FullWidthWidget },
    { id: 'grid', cols: 2, Component: mocks.GridWidget },
  ],
}));

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useBudgetsStore.mockImplementation((select) =>
      select({ budgets: BUDGETS }),
    );
    mocks.useCategoriesStore.mockImplementation((select) =>
      select({ categories: CATEGORIES }),
    );
    mocks.useTransactionsStore.mockImplementation((select) =>
      select({ transactions: TRANSACTIONS }),
    );
    mocks.FullWidthWidget.mockImplementation(({ budgets, transactions }) => (
      <output data-testid="full-widget-sources">
        {budgets.length}:{transactions.length}
      </output>
    ));
    mocks.GridWidget.mockImplementation(({ budgets, transactions }) => (
      <output data-testid="grid-widget-sources">
        {budgets.length}:{transactions.length}
      </output>
    ));
  });

  it('passes budget and transaction sources to each dashboard widget', () => {
    render(<DashboardPage />);

    expect(screen.getByTestId('full-widget-sources')).toHaveTextContent('1:1');
    expect(screen.getByTestId('grid-widget-sources')).toHaveTextContent('1:1');
    expect(screen.getByTestId('grid-widget-sources').parentElement).toHaveClass(
      'lg:col-span-2',
    );
  });
});
