import type { MatcherType } from '#model/rules/matcher-type';

export interface RuleRecord {
  readonly id: string;
  readonly keyword: string;
  readonly matcherType: MatcherType;
  readonly categoryId: string;
  readonly priority: number;
  readonly createdAt: string;
}
