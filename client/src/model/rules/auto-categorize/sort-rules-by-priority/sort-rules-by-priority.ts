import type { RuleRecord } from '#model/rules/rule-record';

export const sortRulesByPriority = (
  rules: ReadonlyArray<RuleRecord>,
): ReadonlyArray<RuleRecord> =>
  [...rules].toSorted((a, b) => b.priority - a.priority);
