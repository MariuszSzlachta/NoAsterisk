import { matchesRule } from '#model/rules/auto-categorize/matches-rule';
import type { RuleRecord } from '#model/rules/rule-record';

export const findMatchingRule = (
  description: string,
  sortedRules: ReadonlyArray<RuleRecord>,
): RuleRecord | undefined =>
  sortedRules.find((rule) => matchesRule(description, rule));
