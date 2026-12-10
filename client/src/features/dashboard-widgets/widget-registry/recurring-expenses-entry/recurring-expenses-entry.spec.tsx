import { MemoryRouter } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useRecurringExpensesWidget } from '#features/dashboard-widgets/ui/hooks/useRecurringExpensesWidget';
import { RecurringExpensesEntry } from '#features/dashboard-widgets/widget-registry/recurring-expenses-entry';

vi.mock(
  '#features/dashboard-widgets/ui/hooks/useRecurringExpensesWidget',
  () => ({
    useRecurringExpensesWidget: vi.fn<typeof useRecurringExpensesWidget>(),
  }),
);

const mockUseRecurringExpensesWidget = vi.mocked(useRecurringExpensesWidget);

describe('RecurringExpensesEntry', () => {
  it('renders recurring expense rows and the recurring-transactions destination', () => {
    mockUseRecurringExpensesWidget.mockReturnValue({
      status: 'loaded',
      data: {
        items: [
          {
            id: 'internet',
            name: 'Internet',
            amount: '80 zł',
            cycle: 'mies.',
          },
        ],
        total: '80 zł',
      },
    });

    render(
      <MemoryRouter>
        <RecurringExpensesEntry />
      </MemoryRouter>,
    );

    expect(screen.getByText('Stałe wydatki')).not.toBeNull();
    expect(screen.getByText('Internet')).not.toBeNull();
    expect(screen.getByRole('link', { name: 'Wszystkie →' })).toHaveAttribute(
      'href',
      '/transactions?filter=recurring',
    );
  });
});
