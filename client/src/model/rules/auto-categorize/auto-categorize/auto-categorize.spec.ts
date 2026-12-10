import { autoCategorize } from '#model/rules/auto-categorize/auto-categorize';
import type { RuleRecord } from '#model/rules/rule-record';
import type { UncategorizedTransaction } from '#model/rules/uncategorized-transaction';
import { describe, expect, it } from 'vitest';

const rule: RuleRecord = {
  id: 'groceries',
  keyword: 'market',
  matcherType: 'Contains',
  categoryId: 'food',
  priority: 1,
  createdAt: '2026-01-01T00:00:00.000Z',
};
const transaction: UncategorizedTransaction = {
  id: 'tx-1',
  description: 'Market purchase',
};

describe('autoCategorize', () => {
  it('returns category assignments for matching uncategorized transactions', () => {
    expect(autoCategorize([rule], [transaction])).toEqual([
      { transactionId: 'tx-1', categoryId: 'food' },
    ]);
  });
});
