import { MemoryRouter } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { BudgetProgressSources } from '#features/dashboard-widgets/model/types';
import { useBudgetProgressWidget } from '#features/dashboard-widgets/ui/hooks/useBudgetProgressWidget';
import { BudgetProgressEntry } from '#features/dashboard-widgets/widget-registry/budget-progress-entry';

vi.mock('#features/dashboard-widgets/ui/hooks/useBudgetProgressWidget', () => ({
  useBudgetProgressWidget: vi.fn<typeof useBudgetProgressWidget>(),
}));

const mockUseBudgetProgressWidget = vi.mocked(useBudgetProgressWidget);
const sources: BudgetProgressSources = {
  budgets: [],
  categories: [],
  transactions: [],
};

describe('BudgetProgressEntry', () => {
  it('passes dashboard sources to the hook and renders the empty-budget state', () => {
    mockUseBudgetProgressWidget.mockReturnValue({ status: 'loaded', data: [] });

    render(
      <MemoryRouter>
        <BudgetProgressEntry {...sources} />
      </MemoryRouter>,
    );

    expect(mockUseBudgetProgressWidget).toHaveBeenCalledWith(sources);
    expect(screen.getByText('Budżety')).not.toBeNull();
    expect(screen.getByText('Brak budżetów')).not.toBeNull();
    expect(screen.getByRole('link', { name: 'Wszystkie →' })).toHaveAttribute(
      'href',
      '/budgets',
    );
  });
});
