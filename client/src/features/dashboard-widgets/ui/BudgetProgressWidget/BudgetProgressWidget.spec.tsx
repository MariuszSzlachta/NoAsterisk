import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { BudgetItemVM } from '#features/dashboard-widgets/model/types';
import { BudgetProgressWidget } from '#features/dashboard-widgets/ui/BudgetProgressWidget';

const EMPTY_ITEMS: readonly BudgetItemVM[] = [];
const BUDGET_ITEMS: readonly BudgetItemVM[] = [
  { label: 'Zakupy', spent: 800, limit: 1000, color: 'var(--expense)' },
  { label: 'Transport', spent: 1200, limit: 1000, color: 'var(--income)' },
];

describe('BudgetProgressWidget', () => {
  it('shows the empty state when there are no budgets', () => {
    render(
      <BudgetProgressWidget
        items={EMPTY_ITEMS}
        title="Budżety"
        currency="zł"
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Budżety' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Brak budżetów')).toBeInTheDocument();
  });

  it('renders each budget with spent and limit amounts when budgets exist', () => {
    render(
      <BudgetProgressWidget
        items={BUDGET_ITEMS}
        title="Budżety"
        currency="€"
      />,
    );

    expect(screen.getByText('Zakupy')).toBeInTheDocument();
    expect(screen.getByText('Transport')).toBeInTheDocument();
    expect(screen.getByText('800,00 €')).toBeInTheDocument();
    expect(screen.getByText('1 200,00 €')).toBeInTheDocument();
    expect(screen.getAllByText('1 000,00 €')).toHaveLength(2);
    expect(screen.queryByText('Brak budżetów')).not.toBeInTheDocument();
  });
});
