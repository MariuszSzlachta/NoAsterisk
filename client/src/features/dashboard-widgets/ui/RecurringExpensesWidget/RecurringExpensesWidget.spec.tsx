import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { RecurringExpensesWidgetVM } from '#features/dashboard-widgets/ui/hooks/useRecurringExpensesWidget';
import { RecurringExpensesWidget } from '#features/dashboard-widgets/ui/RecurringExpensesWidget';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const POPULATED_DATA: RecurringExpensesWidgetVM = {
  items: [
    {
      id: 'streaming',
      name: 'Streaming',
      amount: '45,00 zł',
      cycle: 'mies.',
    },
  ],
  total: '45,00 zł',
};

const EMPTY_DATA: RecurringExpensesWidgetVM = { items: [], total: '0,00 zł' };

describe('RecurringExpensesWidget', () => {
  it('shows recurring expense rows and their monthly total', () => {
    render(
      <RecurringExpensesWidget data={POPULATED_DATA} title="Stałe wydatki" />,
    );

    expect(screen.getByText('Streaming')).toBeInTheDocument();
    expect(screen.getByText('mies.')).toBeInTheDocument();
    expect(screen.getAllByText('45,00 zł')).toHaveLength(2);
    expect(screen.getByText('Razem / mies.')).toBeInTheDocument();
  });

  it('shows the unavailable state when there are no recurring expenses', () => {
    render(<RecurringExpensesWidget data={EMPTY_DATA} title="Stałe wydatki" />);

    expect(
      screen.getByText('dashboard.recurringExpensesUnavailable'),
    ).toBeInTheDocument();
  });
});
