import { MatcherType } from '#domain/categorization-rule/matcher-type.enum';
import { ContainsMatcher } from '#domain/categorization-rule/matchers/contains-matcher';
import { ExactMatcher } from '#domain/categorization-rule/matchers/exact-matcher';
import type { CategorizationMatcher } from '#domain/categorization-rule/matchers';
export const MATCHERS: Record<MatcherType, CategorizationMatcher> = {
  [MatcherType.Contains]: new ContainsMatcher(),
  [MatcherType.Exact]: new ExactMatcher(),
};
