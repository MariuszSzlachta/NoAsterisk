import { render, screen } from '@testing-library/react';
import type { StoredTransaction } from '#model/transaction/types';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type {
  CategoryBreakdownFilters,
  CategoryBreakdownItem,
} from '#features/analytics/model/types';
import { AnalyticsCategoryBreakdown } from '#features/analytics/ui/AnalyticsCategoryBreakdown/AnalyticsCategoryBreakdown';
import type { QueryState } from '#shared/api';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#shared/ui/Card', () => ({
  Card: ({
    children,
    className,
  }: {
    readonly children: React.ReactNode;
    readonly className?: string;
  }) => (
    <div data-testid="card" className={className}>
      {children}
    </div>
  ),
  CardHeader: ({ title }: { readonly title: string }) => <h3>{title}</h3>,
}));

vi.mock('#shared/ui/QueryRenderer', () => ({
  QueryRenderer: <TData,>({
    state,
    children,
  }: {
    readonly state: QueryState<TData>;
    readonly children: (data: TData) => React.JSX.Element;
  }) => {
    if (state.status === 'loaded') {
      return <>{children(state.data)}</>;
    }

    return <div>Loading...</div>;
  },
}));

vi.mock('#features/analytics/ui/CategoryDrilldown', () => ({
  CategoryDrilldown: () => <div data-testid="drilldown">Drilldown</div>,
}));

const mockCreateHandler = vi.fn<(categoryId: string) => () => void>(() =>
  vi.fn<() => void>(),
);
const mockData: readonly CategoryBreakdownItem[] = [
  {
    categoryId: 'cat-groceries',
    categoryLabelKey: 'categories.groceries',
    amount: 500,
    percentage: 50,
  },
  {
    categoryId: 'cat-transport',
    categoryLabelKey: 'categories.transport',
    amount: 300,
    percentage: 30,
  },
];
interface MockCategoryBreakdownResult {
  readonly state: QueryState<readonly CategoryBreakdownItem[]>;
  readonly selectedCategoryId: string | undefined;
  readonly createCategoryClickHandler: (categoryId: string) => () => void;
  readonly handleDrilldownClose: () => void;
}

const mockUseCategoryBreakdown = vi.hoisted(() =>
  vi.fn<() => MockCategoryBreakdownResult>(),
);

vi.mock('#features/analytics/ui/hooks/useCategoryBreakdown', () => ({
  useCategoryBreakdown: mockUseCategoryBreakdown,
}));

const filters: CategoryBreakdownFilters = {
  metric: 'expenses',
  period: '6m',
  granularity: 'monthly',
};
const incomeFilters: CategoryBreakdownFilters = {
  ...filters,
  metric: 'income',
};
const transactions: readonly StoredTransaction[] = [];

const defaultMockResult: MockCategoryBreakdownResult = {
  state: { status: 'loaded', data: mockData },
  selectedCategoryId: undefined,
  createCategoryClickHandler: mockCreateHandler,
  handleDrilldownClose: vi.fn<() => void>(),
};

describe('AnalyticsCategoryBreakdown', () => {
  beforeEach(() => {
    mockUseCategoryBreakdown.mockReturnValue(defaultMockResult);
  });

  it('renders expenses title', () => {
    render(
      <AnalyticsCategoryBreakdown
        filters={filters}
        transactions={transactions}
      />,
    );
    expect(
      screen.getByText('analytics.breakdown.expensesTitle'),
    ).toBeInTheDocument();
  });

  it('uses the compact mobile card padding', () => {
    render(
      <AnalyticsCategoryBreakdown
        filters={filters}
        transactions={transactions}
      />,
    );
    expect(screen.getByTestId('card')).toHaveClass('!p-4', 'lg:!p-5');
  });

  it('renders income title when metric is income', () => {
    render(
      <AnalyticsCategoryBreakdown
        filters={incomeFilters}
        transactions={transactions}
      />,
    );
    expect(
      screen.getByText('analytics.breakdown.incomeTitle'),
    ).toBeInTheDocument();
  });

  it('renders category items', () => {
    render(
      <AnalyticsCategoryBreakdown
        filters={filters}
        transactions={transactions}
      />,
    );
    expect(screen.getByText('categories.groceries')).toBeInTheDocument();
    expect(screen.getByText('categories.transport')).toBeInTheDocument();
  });

  it('does not render drilldown when no category selected', () => {
    render(
      <AnalyticsCategoryBreakdown
        filters={filters}
        transactions={transactions}
      />,
    );
    expect(screen.queryByTestId('drilldown')).not.toBeInTheDocument();
  });

  it('renders drilldown when category is selected', () => {
    mockUseCategoryBreakdown.mockReturnValue({
      ...defaultMockResult,
      selectedCategoryId: 'cat-groceries',
    });
    render(
      <AnalyticsCategoryBreakdown
        filters={filters}
        transactions={transactions}
      />,
    );
    expect(screen.getByTestId('drilldown')).toBeInTheDocument();
  });

  it('renders empty state message when no data', () => {
    mockUseCategoryBreakdown.mockReturnValue({
      ...defaultMockResult,
      state: { status: 'loaded', data: [] },
    });
    render(
      <AnalyticsCategoryBreakdown
        filters={filters}
        transactions={transactions}
      />,
    );
    expect(
      screen.getByText('analytics.breakdown.noExpenses'),
    ).toBeInTheDocument();
  });

  it('renders income empty state message', () => {
    mockUseCategoryBreakdown.mockReturnValue({
      ...defaultMockResult,
      state: { status: 'loaded', data: [] },
    });
    render(
      <AnalyticsCategoryBreakdown
        filters={incomeFilters}
        transactions={transactions}
      />,
    );
    expect(
      screen.getByText('analytics.breakdown.noIncome'),
    ).toBeInTheDocument();
  });
});
