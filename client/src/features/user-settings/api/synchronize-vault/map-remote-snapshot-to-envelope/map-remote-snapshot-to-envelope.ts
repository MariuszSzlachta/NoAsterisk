import type { RemoteVaultSnapshot } from '#features/user-settings/api/synchronize-vault/types';
import { isJsonObject } from '#shared/lib/is-json-object';
import { parseJsonValue } from '#shared/lib/parse-json-value';
import type { JsonObject } from '#shared/types/json-value';

export const mapRemoteSnapshotToEnvelope = (
  snapshot: RemoteVaultSnapshot,
): JsonObject => {
  const header = parseJsonValue(snapshot.header);
  if (!isJsonObject(header)) {
    throw new Error('Invalid sync snapshot header');
  }

  return {
    header,
    ciphertext: snapshot.ciphertext,
    signature: snapshot.signature,
  };
};
