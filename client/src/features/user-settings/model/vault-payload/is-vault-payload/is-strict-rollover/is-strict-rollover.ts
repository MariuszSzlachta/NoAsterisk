import { hasOnlyKeys } from '#features/user-settings/model/vault-payload/is-vault-payload/has-only-keys';
import type { VaultRolloverRecord } from '#features/user-settings/model/vault-payload/types';
import { isRecord } from '#shared/lib/is-record';
import { recordGuards } from '#shared/lib/record-guards';

export const isStrictRollover = (
  value: object | null,
): value is VaultRolloverRecord | null =>
  value === null ||
  (isRecord(value) &&
    recordGuards.hasFiniteNumber(value, 'amount') &&
    (value.targetType === 'same_budget' ||
      value.targetType === 'savings_budget') &&
    recordGuards.hasString(value, 'targetBudgetId') &&
    hasOnlyKeys(value, ['amount', 'targetType', 'targetBudgetId']));
