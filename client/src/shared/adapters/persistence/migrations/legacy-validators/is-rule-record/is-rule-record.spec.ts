import { describe, expect, it } from 'vitest';

import { isRuleRecord } from '#shared/adapters/persistence/migrations/legacy-validators/is-rule-record';

describe('isRuleRecord', () => {
  it('accepts supported matcher types and rejects invalid priorities', () => {
    const rule = {
      id: 'rule-1',
      keyword: 'market',
      matcherType: 'Contains',
      categoryId: 'category-1',
      priority: 2,
      createdAt: '2026-01-01T00:00:00.000Z',
    };

    expect(isRuleRecord(rule)).toBe(true);
    expect(isRuleRecord({ ...rule, matcherType: 'Exact' })).toBe(true);
    expect(isRuleRecord({ ...rule, matcherType: 'contains' })).toBe(false);
    expect(isRuleRecord({ ...rule, priority: Number.POSITIVE_INFINITY })).toBe(
      false,
    );
  });
});
