import { vaultProtocolConstants } from '#shared/adapters/vault-protocol/vault-protocol-constants';
import { fromBase64 } from '#shared/adapters/vault-protocol/vault-protocol-utils/from-base64';
import { hasOnlyKeys } from '#shared/adapters/vault-protocol/vault-protocol-utils/has-only-keys';
import { isRecord } from '#shared/adapters/vault-protocol/vault-protocol-utils/is-record';
import type { SnapshotEnvelopeHeader } from '#shared/adapters/vault-protocol/vault-protocol-utils/types';

export const validateSnapshot = (
  value: object,
): value is {
  readonly header: SnapshotEnvelopeHeader;
  readonly ciphertext: string;
  readonly signature: string;
} => {
  if (
    !isRecord(value) ||
    typeof value.header !== 'object' ||
    value.header === null ||
    Array.isArray(value.header) ||
    !isRecord(value.header) ||
    typeof value.ciphertext !== 'string' ||
    value.header.formatVersion !== vaultProtocolConstants.protocolVersion ||
    value.header.cryptoSuite !== vaultProtocolConstants.cryptoSuite ||
    typeof value.signature !== 'string' ||
    !hasOnlyKeys(value.header, vaultProtocolConstants.snapshotHeaderKeys) ||
    value.ciphertext.length >
      Math.ceil((vaultProtocolConstants.maxCiphertextBytes * 4) / 3)
  ) {
    return false;
  }

  const header = value.header;
  try {
    return (
      typeof header.accountId === 'string' &&
      typeof header.workspaceId === 'string' &&
      typeof header.vaultId === 'string' &&
      typeof header.keyId === 'string' &&
      typeof header.revision === 'number' &&
      Number.isSafeInteger(header.revision) &&
      header.revision > 0 &&
      typeof header.previousEnvelopeHash === 'string' &&
      header.previousEnvelopeHash.length <= 256 &&
      typeof header.createdByDeviceId === 'string' &&
      typeof header.createdAt === 'string' &&
      typeof header.nonce === 'string' &&
      fromBase64(header.nonce, vaultProtocolConstants.nonceLength).length ===
        vaultProtocolConstants.nonceLength &&
      fromBase64(value.signature, 512).length > 0 &&
      hasOnlyKeys(value, ['header', 'ciphertext', 'signature'])
    );
  } catch {
    return false;
  }
};
