import { fireEvent, render, screen } from '@testing-library/react';
import type { CategoryInfo } from '#model/category';
import { describe, expect, it, vi } from 'vitest';

import { CategoryPicker } from '#features/transactions/ui/CategoryPicker';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const CATEGORIES: ReadonlyArray<CategoryInfo> = [
  { id: 'food', label: 'Food', color: '#123456' },
];

describe('CategoryPicker', () => {
  it('shows matching categories and selects the chosen category', async () => {
    const onSelect = vi.fn<(categoryId: string) => void>();
    const { container } = render(
      <CategoryPicker
        categories={CATEGORIES}
        onSelect={onSelect}
        selectionCount={2}
      />,
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Zmień kategorię (2)' }),
    );
    const category = await screen.findByRole('button', { name: 'Food' });
    expect(
      container.querySelector('[style="background-color: rgb(18, 52, 86);"]'),
    ).not.toBeNull();
    fireEvent.click(category);

    expect(onSelect).toHaveBeenCalledWith('food');
  });
});
