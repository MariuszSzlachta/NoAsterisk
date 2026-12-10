import { isMatcherType } from '#model/rules/is-matcher-type';
import type { RuleRecord } from '#model/rules/rule-record';

import { isRecord } from '#shared/lib/is-record';
import { recordGuards } from '#shared/lib/record-guards';

export const isRuleRecord = (value: object): value is RuleRecord =>
  isRecord(value) &&
  recordGuards.hasString(value, 'id') &&
  recordGuards.hasString(value, 'keyword') &&
  typeof value.matcherType === 'string' &&
  isMatcherType(value.matcherType) &&
  recordGuards.hasString(value, 'categoryId') &&
  recordGuards.hasFiniteNumber(value, 'priority') &&
  recordGuards.hasString(value, 'createdAt');
