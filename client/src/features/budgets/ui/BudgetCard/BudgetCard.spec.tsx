import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { BudgetViewModel } from '#features/budgets/model/types/budget-view-model';
import { BudgetCard } from '#features/budgets/ui/BudgetCard';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const BUDGET: BudgetViewModel = {
  id: 'budget-1',
  name: 'Food',
  color: '#112233',
  status: 'onTrack',
  statusLabel: 'onTrack',
  periodLabel: 'December 2026',
  daysRemaining: 12,
  spent: 250,
  limit: 500,
  remaining: 250,
  currency: 'PLN',
  progressPercent: 50,
  spentPercent: 50,
  timePercent: 60,
  transactions: [],
};

describe('BudgetCard', () => {
  it('renders the budget summary and reports the assign action', () => {
    const handleAssignTransaction = vi.fn<(budgetId: string) => void>();

    render(
      <BudgetCard vm={BUDGET} onAssignTransaction={handleAssignTransaction} />,
    );

    expect(screen.getByText('Food')).toBeInTheDocument();
    expect(screen.getByText('budgets.card.remaining')).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: 'budgets.card.assignTransaction' }),
    );
    expect(handleAssignTransaction).toHaveBeenCalledWith('budget-1');
  });
});
