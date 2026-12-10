import { isLegacyRollover } from '#shared/adapters/persistence/migrations/is-legacy-rollover';
import type { LegacyPeriodHistoryRecord } from '#shared/adapters/persistence/migrations/legacy-types';
import { isRecord } from '#shared/lib/is-record';
import { recordGuards } from '#shared/lib/record-guards';

export const isPeriodHistoryRecord = <TValue>(
  value: TValue,
): value is TValue & LegacyPeriodHistoryRecord =>
  isRecord(value) &&
  recordGuards.hasString(value, 'id') &&
  recordGuards.hasString(value, 'budgetId') &&
  recordGuards.hasString(value, 'periodFrom') &&
  recordGuards.hasString(value, 'periodTo') &&
  recordGuards.hasFiniteNumber(value, 'limitAmount') &&
  recordGuards.hasFiniteNumber(value, 'spentAmount') &&
  recordGuards.hasFiniteNumber(value, 'remainingAmount') &&
  recordGuards.hasString(value, 'closedAt') &&
  (value.rollover === null ||
    (isRecord(value.rollover) && isLegacyRollover(value.rollover)));
