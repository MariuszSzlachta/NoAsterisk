import { hasOnlyKeys } from '#features/user-settings/model/vault-payload/is-vault-payload/has-only-keys';
import { isValidDateString } from '#features/user-settings/model/vault-payload/is-vault-payload/is-valid-date-string';
import type { VaultRuleRecord } from '#features/user-settings/model/vault-payload/types';
import { isRecord } from '#shared/lib/is-record';
import { recordGuards } from '#shared/lib/record-guards';

export const isStrictRule = (value: object): value is VaultRuleRecord =>
  isRecord(value) &&
  recordGuards.hasString(value, 'id') &&
  recordGuards.hasString(value, 'keyword') &&
  (value.matcherType === 'Contains' || value.matcherType === 'Exact') &&
  recordGuards.hasString(value, 'categoryId') &&
  recordGuards.hasFiniteNumber(value, 'priority') &&
  typeof value.createdAt === 'string' &&
  isValidDateString(value.createdAt) &&
  hasOnlyKeys(value, [
    'id',
    'keyword',
    'matcherType',
    'categoryId',
    'priority',
    'createdAt',
  ]);
