import { decodeOpaqueSnapshotTransport } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/decode-transport';
import type {
  SnapshotContext,
  SyncSnapshotState,
} from '#shared/adapters/vault-protocol/opaque-sync-snapshot/types';
import { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';
import { isJsonObject } from '#shared/lib/is-json-object';
import { parseJsonValue } from '#shared/lib/parse-json-value';

export const openSyncSnapshot = async (
  transport: string,
  context: Omit<SnapshotContext, 'deviceId'>,
  syncKey: CryptoKey,
  verifyKey: CryptoKey,
  state: SyncSnapshotState,
): Promise<string> => {
  const parsed = parseJsonValue(decodeOpaqueSnapshotTransport(transport));
  if (
    !isJsonObject(parsed) ||
    !('header' in parsed) ||
    !('ciphertext' in parsed) ||
    !('signature' in parsed)
  ) {
    throw new Error('Invalid sync snapshot');
  }

  await vaultProtocol.assertFreshSnapshot(
    parsed,
    state.revision,
    state.envelopeHash,
  );
  return vaultProtocol.decryptSnapshot(parsed, context, syncKey, verifyKey);
};
