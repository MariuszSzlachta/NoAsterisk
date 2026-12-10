import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useBudgetsPage } from '#pages/BudgetsPage/useBudgetsPage/useBudgetsPage';
import {
  useBudgetsPageStore,
  useBudgetsStore,
  usePeriodHistoryStore,
} from '#features/budgets';
import { useTransactionsStore } from '#features/transactions';

type BudgetsState = Pick<
  ReturnType<typeof useBudgetsStore.getState>,
  'budgets'
>;
type PeriodHistoryState = Pick<
  ReturnType<typeof usePeriodHistoryStore.getState>,
  'history'
>;
type TransactionsState = Pick<
  ReturnType<typeof useTransactionsStore.getState>,
  'transactions'
>;

// ─── Mocks ───────────────────────────────────────────────────────

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const MOCK_BUDGETS: BudgetsState['budgets'] = [
  {
    id: 'b1',
    workspaceId: 'ws-1',
    name: 'Monthly',
    color: '#000',
    limitAmount: 100,
    limitCurrency: 'PLN',
    categoryIds: [],
    createdAt: '2026-08-01T00:00:00.000Z',
    isArchived: false,
    budgetType: 'standard',
    period: { type: 'monthly' },
  },
  {
    id: 'b2',
    workspaceId: 'ws-1',
    name: 'Savings 1',
    color: '#111',
    limitAmount: 200,
    limitCurrency: 'PLN',
    categoryIds: [],
    createdAt: '2026-08-01T00:00:00.000Z',
    isArchived: false,
    budgetType: 'savings',
    period: null,
  },
  {
    id: 'b3',
    workspaceId: 'ws-1',
    name: 'Savings 2',
    color: '#222',
    limitAmount: 300,
    limitCurrency: 'PLN',
    categoryIds: [],
    createdAt: '2026-08-01T00:00:00.000Z',
    isArchived: true,
    budgetType: 'savings',
    period: null,
  },
  {
    id: 'b4',
    workspaceId: 'ws-1',
    name: 'Savings 3',
    color: '#333',
    limitAmount: 400,
    limitCurrency: 'PLN',
    categoryIds: [],
    createdAt: '2026-08-01T00:00:00.000Z',
    isArchived: false,
    budgetType: 'savings',
    period: null,
  },
];

vi.mock('#features/budgets', async () => {
  const actual = await vi.importActual('#features/budgets');
  return {
    ...actual,
    useBudgetsStore: <TSelected>(
      selector: (state: BudgetsState) => TSelected,
    ): TSelected => selector({ budgets: MOCK_BUDGETS }),
    usePeriodHistoryStore: <TSelected>(
      selector: (state: PeriodHistoryState) => TSelected,
    ): TSelected => selector({ history: [] }),
  };
});

vi.mock('#features/transactions', () => ({
  useTransactionsStore: <TSelected>(
    selector: (state: TransactionsState) => TSelected,
  ): TSelected => selector({ transactions: [] }),
}));

// ─── Tests ───────────────────────────────────────────────────────

describe('useBudgetsPage', () => {
  beforeEach(() => {
    useBudgetsPageStore.setState({
      activeTab: 'all',
      selectedPeriod: 'monthly',
      customRange: undefined,
      isSavingsFormOpen: false,
      closingBudgetId: null,
    });
  });

  it('returns status tabs with translation keys', () => {
    const { result } = renderHook(() => useBudgetsPage());

    expect(result.current.statusTabs).toHaveLength(2);
    expect(result.current.statusTabs[0]).toEqual({
      id: 'all',
      label: 'budgets.filters.all',
    });
    expect(result.current.statusTabs[1]).toEqual({
      id: 'needsAttention',
      label: 'budgets.filters.needsAttention',
    });
  });

  it('filters savings budgets (non-archived only)', () => {
    const { result } = renderHook(() => useBudgetsPage());

    expect(result.current.savingsBudgets).toHaveLength(2);
    expect(result.current.savingsBudgets.map((b) => b.id)).toEqual([
      'b2',
      'b4',
    ]);
  });

  it('handles tab change with valid filter tab', () => {
    const { result } = renderHook(() => useBudgetsPage());

    act(() => {
      result.current.handleTabChange('needsAttention');
    });

    expect(result.current.activeTab).toBe('needsAttention');
  });

  it('ignores invalid tab values', () => {
    const { result } = renderHook(() => useBudgetsPage());

    act(() => {
      result.current.handleTabChange('invalid');
    });

    expect(result.current.activeTab).toBe('all');
  });

  it('handles period change with valid period', () => {
    const { result } = renderHook(() => useBudgetsPage());

    act(() => {
      result.current.handlePeriodChange('yearly');
    });

    expect(result.current.selectedPeriod).toBe('yearly');
  });

  it('ignores invalid period values', () => {
    const { result } = renderHook(() => useBudgetsPage());

    act(() => {
      result.current.handlePeriodChange('invalid');
    });

    expect(result.current.selectedPeriod).toBe('monthly');
  });

  it('handles custom range change', () => {
    const range = { from: new Date('2026-01-01'), to: new Date('2026-01-31') };
    const { result } = renderHook(() => useBudgetsPage());

    act(() => {
      result.current.handleCustomRangeChange(range);
    });

    expect(result.current.customRange).toEqual(range);
  });

  it('opens and closes savings form', () => {
    const { result } = renderHook(() => useBudgetsPage());

    act(() => {
      result.current.handleOpenSavingsForm();
    });
    expect(result.current.isSavingsFormOpen).toBe(true);

    act(() => {
      result.current.handleCloseSavingsForm();
    });
    expect(result.current.isSavingsFormOpen).toBe(false);
  });

  it('opens and closes closure modal', () => {
    const { result } = renderHook(() => useBudgetsPage());

    act(() => {
      result.current.handleClosePeriod('b1');
    });
    expect(result.current.closingBudgetId).toBe('b1');

    act(() => {
      result.current.handleCloseClosureModal();
    });
    expect(result.current.closingBudgetId).toBeNull();
  });
});
