import { MemoryRouter } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useCategoryDonutWidget } from '#features/dashboard-widgets/ui/hooks/useCategoryDonutWidget';
import { CategoryDonutEntry } from '#features/dashboard-widgets/widget-registry/category-donut-entry';

vi.mock('#features/dashboard-widgets/ui/hooks/useCategoryDonutWidget', () => ({
  useCategoryDonutWidget: vi.fn<typeof useCategoryDonutWidget>(),
}));

const mockUseCategoryDonutWidget = vi.mocked(useCategoryDonutWidget);
const sources = { budgets: [], categories: [], transactions: [] };

describe('CategoryDonutEntry', () => {
  it('shows the empty-expenses message and category-analysis link', () => {
    mockUseCategoryDonutWidget.mockReturnValue({ status: 'loaded', data: [] });

    render(
      <MemoryRouter>
        <CategoryDonutEntry {...sources} />
      </MemoryRouter>,
    );

    expect(screen.getByText('Wydatki wg kategorii')).not.toBeNull();
    expect(screen.getByText('Brak danych o wydatkach')).not.toBeNull();
    expect(screen.getByRole('link', { name: 'Analiza →' })).toHaveAttribute(
      'href',
      '/analytics?metric=expenses',
    );
  });
});
