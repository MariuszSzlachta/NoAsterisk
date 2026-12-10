import type { MatcherType } from '#model/rules/matcher-type';

export const MATCHER_LABEL_KEYS: Record<MatcherType, string> = {
  Contains: 'rules.form.matcherContains',
  Exact: 'rules.form.matcherExact',
};
