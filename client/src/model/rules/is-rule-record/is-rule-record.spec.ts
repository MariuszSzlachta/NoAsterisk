import { isRuleRecord } from '#model/rules/is-rule-record';
import { describe, expect, it } from 'vitest';

describe('isRuleRecord', () => {
  it('accepts a complete rule record', () => {
    expect(
      isRuleRecord({
        id: 'rule-1',
        keyword: 'market',
        matcherType: 'Contains',
        categoryId: 'food',
        priority: 1,
        createdAt: '2026-01-01T00:00:00.000Z',
      }),
    ).toBe(true);
  });

  it('rejects a rule record with an unsupported matcher', () => {
    expect(
      isRuleRecord({
        id: 'rule-1',
        keyword: 'market',
        matcherType: 'Prefix',
        categoryId: 'food',
        priority: 1,
        createdAt: '2026-01-01T00:00:00.000Z',
      }),
    ).toBe(false);
  });
});
