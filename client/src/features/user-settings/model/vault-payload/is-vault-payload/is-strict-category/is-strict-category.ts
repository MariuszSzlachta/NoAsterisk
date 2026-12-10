import { hasOnlyKeys } from '#features/user-settings/model/vault-payload/is-vault-payload/has-only-keys';
import type { VaultCategoryRecord } from '#features/user-settings/model/vault-payload/types';
import { isRecord } from '#shared/lib/is-record';
import { recordGuards } from '#shared/lib/record-guards';

export const isStrictCategory = (value: object): value is VaultCategoryRecord =>
  isRecord(value) &&
  recordGuards.hasString(value, 'id') &&
  recordGuards.hasString(value, 'label') &&
  recordGuards.hasString(value, 'color') &&
  hasOnlyKeys(value, ['id', 'label', 'color']);
