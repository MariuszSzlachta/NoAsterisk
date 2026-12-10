import type { LegacyRuleRecord } from '#shared/adapters/persistence/migrations/legacy-types';
import { isRecord } from '#shared/lib/is-record';
import { recordGuards } from '#shared/lib/record-guards';

export const isRuleRecord = <TValue>(
  value: TValue,
): value is TValue & LegacyRuleRecord =>
  isRecord(value) &&
  recordGuards.hasString(value, 'id') &&
  recordGuards.hasString(value, 'keyword') &&
  typeof value.matcherType === 'string' &&
  (value.matcherType === 'Contains' || value.matcherType === 'Exact') &&
  recordGuards.hasString(value, 'categoryId') &&
  recordGuards.hasFiniteNumber(value, 'priority') &&
  recordGuards.hasString(value, 'createdAt');
