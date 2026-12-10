import { isJsonObject } from '@shared/application/is-json-object';
import type { JsonObject, JsonValue } from '@shared/types/json-value';
import { snapshotSignatureConstants } from '@vault-protocol/infrastructure/snapshot-signature-constants';

export const isExpectedDeviceSnapshotHeader = (
  value: JsonValue | undefined,
  snapshot: {
    readonly vaultId: string;
    readonly keyId: string;
    readonly deviceId: string;
    readonly revision: number;
    readonly previousEnvelopeHash: string;
  },
): value is JsonObject => {
  if (!isJsonObject(value)) {
    return false;
  }

  if (
    Object.keys(value).length !==
      snapshotSignatureConstants.headerKeys.length ||
    !snapshotSignatureConstants.headerKeys.every((key) => key in value)
  ) {
    return false;
  }

  return (
    value.formatVersion === 2 &&
    value.cryptoSuite === 'HKDF-SHA256/AES-256-GCM' &&
    value.vaultId === snapshot.vaultId &&
    value.keyId === snapshot.keyId &&
    value.createdByDeviceId === snapshot.deviceId &&
    value.revision === snapshot.revision &&
    value.previousEnvelopeHash === snapshot.previousEnvelopeHash &&
    typeof value.accountId === 'string' &&
    typeof value.workspaceId === 'string' &&
    typeof value.createdAt === 'string' &&
    typeof value.nonce === 'string'
  );
};
