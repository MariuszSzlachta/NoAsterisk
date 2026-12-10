import type { MatcherType } from '#model/rules/matcher-type';

export const isMatcherType = (value: string): value is MatcherType =>
  value === 'Contains' || value === 'Exact';
