import type { AutoCategorizeResult as AutoCategorizeResultContract } from '#model/rules/auto-categorize-result';
import type { MatcherType as MatcherTypeContract } from '#model/rules/matcher-type';
import type { RuleRecord as RuleRecordContract } from '#model/rules/rule-record';
import type { UncategorizedTransaction as UncategorizedTransactionContract } from '#model/rules/uncategorized-transaction';

import type { RuleViewModel as RuleViewModelContract } from '#features/admin-rules/model/rule-view-model';

export type MatcherType = MatcherTypeContract;
export type RuleRecord = RuleRecordContract;
export type RuleViewModel = RuleViewModelContract;
export type AutoCategorizeResult = AutoCategorizeResultContract;
export type UncategorizedTransaction = UncategorizedTransactionContract;
