import { matchesRule } from '#model/rules/auto-categorize/matches-rule';
import type { RuleRecord } from '#model/rules/rule-record';
import { describe, expect, it } from 'vitest';

const rule: RuleRecord = {
  id: 'groceries',
  keyword: 'market',
  matcherType: 'Contains',
  categoryId: 'food',
  priority: 1,
  createdAt: '2026-01-01T00:00:00.000Z',
};

describe('matchesRule', () => {
  it('applies the selected matcher to a valid rule', () => {
    expect(matchesRule('Market purchase', rule)).toBe(true);
    expect(
      matchesRule('Market purchase', { ...rule, matcherType: 'Exact' }),
    ).toBe(false);
  });

  it('rejects an invalid rule before matching', () => {
    expect(matchesRule('Market purchase', { ...rule, keyword: ' ' })).toBe(
      false,
    );
  });
});
