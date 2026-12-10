import type { LegacyRolloverRecord } from '#shared/adapters/persistence/migrations/legacy-types';
import { isRecord } from '#shared/lib/is-record';
import { recordGuards } from '#shared/lib/record-guards';

export const isLegacyRollover = <TValue>(
  value: TValue,
): value is TValue & (LegacyRolloverRecord | null) => {
  if (value === null) {
    return true;
  }

  return (
    isRecord(value) &&
    recordGuards.hasFiniteNumber(value, 'amount') &&
    (value.targetType === 'same_budget' ||
      value.targetType === 'savings_budget') &&
    recordGuards.hasString(value, 'targetBudgetId')
  );
};
