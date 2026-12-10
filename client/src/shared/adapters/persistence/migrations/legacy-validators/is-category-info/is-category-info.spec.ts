import { describe, expect, it } from 'vitest';

import { isCategoryInfo } from '#shared/adapters/persistence/migrations/legacy-validators/is-category-info';

describe('isCategoryInfo', () => {
  it('accepts legacy category information with string fields', () => {
    expect(
      isCategoryInfo({ id: 'category-1', label: 'Zakupy', color: 'green' }),
    ).toBe(true);
    expect(
      isCategoryInfo({ id: 'category-1', label: 'Zakupy', color: 5 }),
    ).toBe(false);
    expect(isCategoryInfo(undefined)).toBe(false);
  });
});
