import { hasOnlyKeys } from '#features/user-settings/model/vault-payload/is-vault-payload/has-only-keys';
import { isStrictRollover } from '#features/user-settings/model/vault-payload/is-vault-payload/is-strict-rollover';
import { isValidDateString } from '#features/user-settings/model/vault-payload/is-vault-payload/is-valid-date-string';
import type { VaultPeriodHistoryRecord } from '#features/user-settings/model/vault-payload/types';
import { isRecord } from '#shared/lib/is-record';
import { recordGuards } from '#shared/lib/record-guards';

export const isStrictPeriodHistory = (
  value: object,
): value is VaultPeriodHistoryRecord =>
  isRecord(value) &&
  recordGuards.hasString(value, 'id') &&
  recordGuards.hasString(value, 'budgetId') &&
  typeof value.periodFrom === 'string' &&
  isValidDateString(value.periodFrom) &&
  typeof value.periodTo === 'string' &&
  isValidDateString(value.periodTo) &&
  recordGuards.hasFiniteNumber(value, 'limitAmount') &&
  recordGuards.hasFiniteNumber(value, 'spentAmount') &&
  recordGuards.hasFiniteNumber(value, 'remainingAmount') &&
  typeof value.closedAt === 'string' &&
  isValidDateString(value.closedAt) &&
  (value.rollover === null ||
    (isRecord(value.rollover) && isStrictRollover(value.rollover))) &&
  hasOnlyKeys(value, [
    'id',
    'budgetId',
    'periodFrom',
    'periodTo',
    'limitAmount',
    'spentAmount',
    'remainingAmount',
    'closedAt',
    'rollover',
  ]);
