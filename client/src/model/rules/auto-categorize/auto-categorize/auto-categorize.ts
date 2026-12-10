import type { AutoCategorizeResult } from '#model/rules/auto-categorize-result';
import { filterUncategorized } from '#model/rules/auto-categorize/filter-uncategorized';
import { findMatchingRule } from '#model/rules/auto-categorize/find-matching-rule';
import { isValidRule } from '#model/rules/auto-categorize/is-valid-rule';
import { sortRulesByPriority } from '#model/rules/auto-categorize/sort-rules-by-priority';
import type { RuleRecord } from '#model/rules/rule-record';
import type { UncategorizedTransaction } from '#model/rules/uncategorized-transaction';

export const autoCategorize = (
  rules: ReadonlyArray<RuleRecord>,
  transactions: ReadonlyArray<UncategorizedTransaction>,
): ReadonlyArray<AutoCategorizeResult> => {
  const validRules = rules.filter(isValidRule);

  if (validRules.length === 0) {
    return [];
  }

  const sortedRules = sortRulesByPriority(validRules);
  const uncategorized = filterUncategorized(transactions);

  return uncategorized.flatMap((tx) => {
    const matchingRule = findMatchingRule(tx.description, sortedRules);

    if (matchingRule) {
      return [
        {
          transactionId: tx.id,
          categoryId: matchingRule.categoryId,
        },
      ];
    }

    return [];
  });
};
