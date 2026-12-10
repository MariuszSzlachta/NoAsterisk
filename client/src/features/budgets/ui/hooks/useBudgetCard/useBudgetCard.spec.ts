import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useBudgetCard } from '#features/budgets/ui/hooks/useBudgetCard/useBudgetCard';

describe('useBudgetCard', () => {
  it('tracks expansion and reports period actions for its budget', () => {
    const onAssignTransaction = vi.fn<(budgetId: string) => void>();
    const onClosePeriod = vi.fn<(budgetId: string) => void>();
    const { result } = renderHook(() =>
      useBudgetCard({
        budgetId: 'budget-1',
        status: 'awaitingClosure',
        remaining: 125,
        onAssignTransaction,
        onClosePeriod,
      }),
    );

    expect(result.current.isExpanded).toBe(false);
    expect(result.current.isAwaitingClosure).toBe(true);
    expect(result.current.closePeriodLabel).toBe('budgets.card.closePeriod');

    act(() => {
      result.current.handleToggleExpand();
    });
    expect(result.current.isExpanded).toBe(true);

    act(() => {
      result.current.handleAssignTransaction();
      result.current.handleClosePeriod();
    });

    expect(onAssignTransaction).toHaveBeenCalledWith('budget-1');
    expect(onClosePeriod).toHaveBeenCalledWith('budget-1');
  });

  it('uses the close-and-reopen label when no amount remains', () => {
    const { result } = renderHook(() =>
      useBudgetCard({
        budgetId: 'budget-2',
        status: 'onTrack',
        remaining: 0,
      }),
    );

    expect(result.current.closePeriodLabel).toBe('budgets.card.closeAndReopen');
  });
});
