import { describe, expect, it } from 'vitest';

import { getCategoryColor } from '#features/dashboard-widgets/model/transformers/get-category-color';

describe('getCategoryColor', () => {
  it('uses the mapped color for a known category', () => {
    expect(getCategoryColor('Zakupy')).toBe('var(--cat-groceries)');
  });

  it('uses the fallback color for unknown categories', () => {
    expect(getCategoryColor('Other')).toBe('var(--fg-subtle)');
  });
});
