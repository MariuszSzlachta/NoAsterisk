import { describe, expect, it } from 'vitest';

import { groupCategoryTail } from '#features/dashboard-widgets/model/transformers/group-category-tail';

describe('groupCategoryTail', () => {
  it('keeps the input values when there are at most six categories', () => {
    const data = [{ label: 'Groceries', value: 10 }];

    expect(groupCategoryTail(data)).toEqual(data);
  });

  it('keeps six largest categories and sums the remainder', () => {
    const data = Array.from({ length: 8 }, (_, index) => ({
      label: `Category ${String(index)}`,
      value: 100 - index * 10,
    }));

    expect(groupCategoryTail(data)).toEqual([
      ...data.slice(0, 6),
      { label: 'Inne (2 kategorii)', value: 70 },
    ]);
  });
});
