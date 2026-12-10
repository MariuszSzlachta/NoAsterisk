import { containsMatch } from '#model/rules/auto-categorize/contains-match';
import { exactMatch } from '#model/rules/auto-categorize/exact-match';
import { isValidRule } from '#model/rules/auto-categorize/is-valid-rule';
import type { RuleRecord } from '#model/rules/rule-record';

export const matchesRule = (description: string, rule: RuleRecord): boolean => {
  if (!isValidRule(rule)) {
    return false;
  }

  switch (rule.matcherType) {
    case 'Contains':
      return containsMatch(description, rule.keyword);
    case 'Exact':
      return exactMatch(description, rule.keyword);
    default:
      return false;
  }
};
