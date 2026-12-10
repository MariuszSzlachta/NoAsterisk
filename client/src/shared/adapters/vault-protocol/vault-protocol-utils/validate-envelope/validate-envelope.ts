import { vaultProtocolConstants } from '#shared/adapters/vault-protocol/vault-protocol-constants';
import { fromBase64 } from '#shared/adapters/vault-protocol/vault-protocol-utils/from-base64';
import { hasOnlyKeys } from '#shared/adapters/vault-protocol/vault-protocol-utils/has-only-keys';
import { isRecord } from '#shared/adapters/vault-protocol/vault-protocol-utils/is-record';
import type {
  RecordEnvelopeHeader,
  SnapshotEnvelopeHeader,
} from '#shared/adapters/vault-protocol/vault-protocol-utils/types';

export const validateEnvelope = (
  value: object,
): value is {
  readonly header: RecordEnvelopeHeader | SnapshotEnvelopeHeader;
  readonly ciphertext: string;
} => {
  if (
    !isRecord(value) ||
    typeof value.header !== 'object' ||
    value.header === null ||
    Array.isArray(value.header) ||
    !isRecord(value.header) ||
    !hasOnlyKeys(value, ['header', 'ciphertext']) ||
    typeof value.ciphertext !== 'string'
  ) {
    return false;
  }

  const header = value.header;
  const recordHeaderIsValid =
    hasOnlyKeys(header, vaultProtocolConstants.envelopeHeaderKeys) &&
    typeof header.accountId === 'string' &&
    typeof header.workspaceId === 'string' &&
    typeof header.vaultId === 'string' &&
    typeof header.keyId === 'string' &&
    typeof header.collection === 'string' &&
    typeof header.recordId === 'string' &&
    typeof header.nonce === 'string';
  const snapshotHeaderIsValid =
    hasOnlyKeys(header, vaultProtocolConstants.snapshotHeaderKeys) &&
    typeof header.accountId === 'string' &&
    typeof header.workspaceId === 'string' &&
    typeof header.vaultId === 'string' &&
    typeof header.keyId === 'string' &&
    typeof header.revision === 'number' &&
    Number.isSafeInteger(header.revision) &&
    typeof header.previousEnvelopeHash === 'string' &&
    typeof header.createdByDeviceId === 'string' &&
    typeof header.createdAt === 'string' &&
    typeof header.nonce === 'string';
  try {
    return (
      header.formatVersion === vaultProtocolConstants.protocolVersion &&
      header.cryptoSuite === vaultProtocolConstants.cryptoSuite &&
      (recordHeaderIsValid || snapshotHeaderIsValid) &&
      value.ciphertext.length <=
        Math.ceil((vaultProtocolConstants.maxCiphertextBytes * 4) / 3) &&
      fromBase64(value.ciphertext).length <=
        vaultProtocolConstants.maxCiphertextBytes
    );
  } catch {
    return false;
  }
};
