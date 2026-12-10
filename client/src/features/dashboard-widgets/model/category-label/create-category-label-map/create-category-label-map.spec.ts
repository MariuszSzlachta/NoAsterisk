import { describe, expect, it } from 'vitest';

import { createCategoryLabelMap } from '#features/dashboard-widgets/model/category-label/create-category-label-map';

describe('createCategoryLabelMap', () => {
  it('uses the built-in label when stored category data repeats its id', () => {
    const labels = createCategoryLabelMap([
      { id: 'cat-groceries', label: 'cat-groceries', color: '#4ade80' },
    ]);

    expect(labels.get('cat-groceries')).toBe('Spożywcze');
  });

  it('keeps a custom category label', () => {
    const labels = createCategoryLabelMap([
      { id: 'custom-food', label: 'Custom category', color: '#fff' },
    ]);

    expect(labels.get('custom-food')).toBe('Custom category');
  });
});
