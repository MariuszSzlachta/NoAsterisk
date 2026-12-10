import { describe, expect, it } from 'vitest';

import { groupByCategoryId } from '#features/admin-rules/model/apply-rules/group-by-category-id';

describe('groupByCategoryId', () => {
  it('groups transaction ids by category and keeps input order', () => {
    const groups = groupByCategoryId([
      { transactionId: 'tx-1', categoryId: 'food' },
      { transactionId: 'tx-2', categoryId: 'travel' },
      { transactionId: 'tx-3', categoryId: 'food' },
    ]);

    expect(groups.get('food')).toEqual(['tx-1', 'tx-3']);
    expect(groups.get('travel')).toEqual(['tx-2']);
  });

  it('returns an empty map when no rules matched', () => {
    expect(groupByCategoryId([])).toEqual(new Map());
  });
});
