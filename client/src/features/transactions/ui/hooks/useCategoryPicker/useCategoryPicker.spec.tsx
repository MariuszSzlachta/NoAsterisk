import { useCallback } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import type { CategoryInfo } from '#model/category';
import { describe, expect, it, vi } from 'vitest';

import { useCategoryPicker } from '#features/transactions/ui/hooks/useCategoryPicker';

const CATEGORIES: ReadonlyArray<CategoryInfo> = [
  { id: 'food', label: 'Food', color: '#123456' },
  { id: 'travel', label: 'Travel', color: '#abcdef' },
];

const Harness = ({
  onSelect,
}: {
  readonly onSelect: (id: string) => void;
}): React.JSX.Element => {
  const picker = useCategoryPicker({ categories: CATEGORIES, onSelect });
  const openPicker = useCallback((): void => {
    picker.handleOpenChange(true);
  }, [picker]);
  const selectFood = useCallback((): void => {
    picker.handleCategorySelect('food');
  }, [picker]);

  return (
    <>
      <input
        aria-label="Search categories"
        onChange={picker.handleSearchChange}
      />
      <button onClick={openPicker}>Open picker</button>
      <button onClick={selectFood}>Choose food</button>
      <output>
        {picker.filtered.map((category) => category.label).join(',')}
      </output>
      <output>{picker.open ? 'open' : 'closed'}</output>
      <output>{picker.search}</output>
    </>
  );
};

describe('useCategoryPicker', () => {
  it('filters categories by label and clears search after selection', () => {
    const onSelect = vi.fn<(id: string) => void>();
    render(<Harness onSelect={onSelect} />);

    fireEvent.change(
      screen.getByRole('textbox', { name: 'Search categories' }),
      {
        target: { value: 'tra' },
      },
    );
    expect(screen.getByText('Travel')).toBeInTheDocument();
    expect(screen.queryByText('Food')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Choose food' }));
    expect(onSelect).toHaveBeenCalledWith('food');
    expect(screen.getByText('Food,Travel')).toBeInTheDocument();
    expect(screen.getByText('closed')).toBeInTheDocument();
  });
});
