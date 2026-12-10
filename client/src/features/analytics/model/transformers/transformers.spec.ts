import { describe, expect, it } from 'vitest';

import { mapBreakdownToChartData } from '#features/analytics/model/transformers/transformers';

describe('mapBreakdownToChartData', () => {
  it('maps category and amount to label and value', () => {
    const items = [
      {
        categoryId: 'cat-groceries',
        categoryLabelKey: 'categories.groceries',
        amount: 1200,
        percentage: 40,
      },
      {
        categoryId: 'cat-transport',
        categoryLabelKey: 'categories.transport',
        amount: 800,
        percentage: 27,
      },
    ];

    expect(mapBreakdownToChartData(items)).toEqual([
      { label: 'categories.groceries', value: 1200 },
      { label: 'categories.transport', value: 800 },
    ]);
  });

  it('returns empty array for empty input', () => {
    expect(mapBreakdownToChartData([])).toEqual([]);
  });
});
