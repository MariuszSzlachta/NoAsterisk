import { findMatchingRule } from '#model/rules/auto-categorize/find-matching-rule';
import type { RuleRecord } from '#model/rules/rule-record';
import { describe, expect, it } from 'vitest';

const rule: RuleRecord = {
  id: 'groceries',
  keyword: 'market',
  matcherType: 'Contains',
  categoryId: 'food',
  priority: 2,
  createdAt: '2026-01-01T00:00:00.000Z',
};

describe('findMatchingRule', () => {
  it('returns the first matching rule', () => {
    expect(findMatchingRule('Market purchase', [rule])).toBe(rule);
  });

  it('returns undefined if no rule matches', () => {
    expect(findMatchingRule('Taxi fare', [rule])).toBeUndefined();
  });
});
