import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { RecentTransactionVM } from '#features/dashboard-widgets/model/types';
import { RecentTransactionsWidget } from '#features/dashboard-widgets/ui/RecentTransactionsWidget';

const NO_TRANSACTIONS: readonly RecentTransactionVM[] = [];
const TRANSACTIONS: readonly RecentTransactionVM[] = [
  {
    id: 'transaction-1',
    merchant: 'Market',
    category: 'Groceries',
    categoryColor: 'var(--cat-groceries)',
    date: '2026-09-10',
    amount: '-20,00 €',
    direction: 'expense',
  },
  {
    id: 'transaction-2',
    merchant: 'Employer',
    category: 'Income',
    categoryColor: 'var(--income)',
    date: '2026-09-09',
    amount: '+1 000,00 €',
    direction: 'income',
  },
];

describe('RecentTransactionsWidget', () => {
  it('shows the empty state when there are no recent transactions', () => {
    render(
      <RecentTransactionsWidget
        transactions={NO_TRANSACTIONS}
        title="Ostatnie transakcje"
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Ostatnie transakcje' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Brak transakcji')).toBeInTheDocument();
  });

  it('renders each transaction with its category color and amount semantics', () => {
    render(
      <RecentTransactionsWidget
        transactions={TRANSACTIONS}
        title="Ostatnie transakcje"
      />,
    );

    expect(screen.getByText('Market')).toBeInTheDocument();
    expect(screen.getByText('Groceries · 2026-09-10')).toBeInTheDocument();
    expect(screen.getByText('-20,00 €')).toHaveClass('text-expense');
    expect(screen.getByText('+1 000,00 €')).toHaveClass('text-income');
    expect(
      screen.getByText('Market').closest('li')?.querySelector('circle'),
    ).toHaveAttribute('fill', 'var(--cat-groceries)');
  });
});
