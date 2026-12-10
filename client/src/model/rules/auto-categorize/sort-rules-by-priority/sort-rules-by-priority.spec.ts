import { sortRulesByPriority } from '#model/rules/auto-categorize/sort-rules-by-priority';
import type { RuleRecord } from '#model/rules/rule-record';
import { describe, expect, it } from 'vitest';

const makeRule = (id: string, priority: number): RuleRecord => ({
  id,
  keyword: id,
  matcherType: 'Contains',
  categoryId: 'food',
  priority,
  createdAt: '2026-01-01T00:00:00.000Z',
});

describe('sortRulesByPriority', () => {
  it('sorts a copy by descending priority', () => {
    const rules = [makeRule('low', 1), makeRule('high', 5)];

    expect(sortRulesByPriority(rules).map(({ id }) => id)).toEqual([
      'high',
      'low',
    ]);
    expect(rules.map(({ id }) => id)).toEqual(['low', 'high']);
  });
});
