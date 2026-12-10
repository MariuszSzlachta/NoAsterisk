import { isValidRule } from '#model/rules/auto-categorize/is-valid-rule';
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

describe('isValidRule', () => {
  it('accepts a non-empty keyword at the minimum priority', () => {
    expect(isValidRule(rule)).toBe(true);
  });

  it('rejects blank keywords and priorities below the minimum', () => {
    expect(isValidRule({ ...rule, keyword: '  ' })).toBe(false);
    expect(isValidRule({ ...rule, priority: 0 })).toBe(false);
  });
});
