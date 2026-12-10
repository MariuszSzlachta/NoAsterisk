import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { SavingsBudgetCard } from '#features/budgets/ui/SavingsBudgetCard/SavingsBudgetCard';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#features/budgets/ui/hooks/useSavingsCard', () => ({
  useSavingsCard: () => ({
    vm: {
      id: 'savings-1',
      name: 'Emergency fund',
      color: 'green',
      accumulated: 250,
      goalAmount: 1000,
      currency: 'PLN',
      progressPercent: 25,
      lastInflow: null,
    },
    inflowHistory: [],
    isHistoryExpanded: false,
    handleToggleHistory: () => undefined,
  }),
}));

describe('SavingsBudgetCard', () => {
  it('renders the savings summary and reports edit and delete actions', () => {
    const onEditBudget = vi.fn<(budgetId: string) => void>();
    const onDeleteBudget = vi.fn<(budgetId: string) => void>();

    render(
      <SavingsBudgetCard
        budgetId="savings-1"
        onEditBudget={onEditBudget}
        onDeleteBudget={onDeleteBudget}
      />,
    );

    expect(screen.getByText('Emergency fund')).toBeInTheDocument();
    expect(screen.getByText('budgets.savings.accumulated')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'budgets.form.titleEdit' }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'budgets.form.delete' }),
    );

    expect(onEditBudget).toHaveBeenCalledWith('savings-1');
    expect(onDeleteBudget).toHaveBeenCalledWith('savings-1');
  });
});
