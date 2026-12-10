import type { SyncSnapshot } from '#shared/api/vault-protocol/sync-snapshot-api/types';
import { isJsonObject } from '#shared/lib/is-json-object';
import type { JsonObject, JsonValue } from '#shared/types/json-value';

export const isSyncSnapshot = (
  value: JsonValue | undefined,
): value is JsonObject & SyncSnapshot => {
  if (!isJsonObject(value)) {
    return false;
  }

  const allowedKeys = [
    'vaultId',
    'keyId',
    'deviceId',
    'revision',
    'previousEnvelopeHash',
    'envelopeHash',
    'header',
    'ciphertext',
    'signature',
    'signingPublicKey',
    'createdAt',
  ];
  return (
    Object.keys(value).every((key) => allowedKeys.includes(key)) &&
    Object.keys(value).length === allowedKeys.length &&
    typeof value.vaultId === 'string' &&
    typeof value.keyId === 'string' &&
    typeof value.deviceId === 'string' &&
    typeof value.revision === 'number' &&
    Number.isSafeInteger(value.revision) &&
    value.revision > 0 &&
    typeof value.previousEnvelopeHash === 'string' &&
    typeof value.envelopeHash === 'string' &&
    typeof value.header === 'string' &&
    typeof value.ciphertext === 'string' &&
    typeof value.signature === 'string' &&
    typeof value.signingPublicKey === 'string' &&
    typeof value.createdAt === 'string'
  );
};
