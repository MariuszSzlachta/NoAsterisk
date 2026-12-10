import { filterUncategorized } from '#model/rules/auto-categorize/filter-uncategorized';
import type { UncategorizedTransaction } from '#model/rules/uncategorized-transaction';
import { describe, expect, it } from 'vitest';

const transactions: ReadonlyArray<UncategorizedTransaction> = [
  { id: 'uncategorized', description: 'Coffee' },
  { id: 'categorized', description: 'Groceries', categoryId: 'food' },
];

describe('filterUncategorized', () => {
  it('returns only records without a category', () => {
    expect(filterUncategorized(transactions)).toEqual([transactions[0]]);
  });
});
