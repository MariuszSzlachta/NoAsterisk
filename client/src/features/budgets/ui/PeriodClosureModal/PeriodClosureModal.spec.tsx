import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { BudgetViewModel } from '#features/budgets/model/types/budget-view-model';
import { usePeriodClosure } from '#features/budgets/ui/hooks/usePeriodClosure';
import { PeriodClosureModal } from '#features/budgets/ui/PeriodClosureModal';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#features/budgets/ui/hooks/usePeriodClosure', () => ({
  usePeriodClosure: vi.fn<typeof usePeriodClosure>(),
}));

const BUDGET: BudgetViewModel = {
  id: 'budget-1',
  name: 'Food',
  color: '#112233',
  status: 'awaitingClosure',
  statusLabel: 'awaitingClosure',
  periodLabel: 'December 2026',
  daysRemaining: 0,
  spent: 250,
  limit: 500,
  remaining: 250,
  currency: 'PLN',
  progressPercent: 50,
  spentPercent: 50,
  timePercent: 100,
  transactions: [],
};

describe('PeriodClosureModal', () => {
  it('renders the budget summary and closes from the cancel action', () => {
    const handleOptionChange =
      vi.fn<(option: 'carry_forward' | 'savings' | 'discard') => void>();
    const handleSavingsSelect = vi.fn<(budgetId: string) => void>();
    const handleSubmit = vi.fn<() => void>();
    const onClose = vi.fn<() => void>();

    vi.mocked(usePeriodClosure).mockReturnValue({
      selectedOption: 'carry_forward',
      selectedSavingsBudgetId: '',
      savingsBudgetOptions: [],
      hasSavingsBudgets: false,
      hasSurplus: true,
      isSubmitDisabled: false,
      handleOptionChange,
      handleSavingsSelect,
      handleSubmit,
    });

    render(
      <PeriodClosureModal budgetId="budget-1" vm={BUDGET} onClose={onClose} />,
    );

    expect(screen.getByRole('dialog')).toHaveAccessibleName(
      'budgets.closure.title',
    );
    expect(screen.getByText('budgets.closure.limit')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'budgets.closure.cancel' }),
    );

    expect(onClose).toHaveBeenCalledOnce();
  });
});
