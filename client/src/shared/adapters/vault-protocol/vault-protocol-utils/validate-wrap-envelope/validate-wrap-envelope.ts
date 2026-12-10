import { vaultProtocolConstants } from '#shared/adapters/vault-protocol/vault-protocol-constants';
import { fromBase64 } from '#shared/adapters/vault-protocol/vault-protocol-utils/from-base64';
import { hasOnlyKeys } from '#shared/adapters/vault-protocol/vault-protocol-utils/has-only-keys';
import { isRecord } from '#shared/adapters/vault-protocol/vault-protocol-utils/is-record';
import type { VmkEnvelopeHeader } from '#shared/adapters/vault-protocol/vault-protocol-utils/types';

export const validateWrapEnvelope = (
  value: object,
): value is {
  readonly header: VmkEnvelopeHeader;
  readonly ciphertext: string;
} => {
  if (
    !isRecord(value) ||
    typeof value.header !== 'object' ||
    value.header === null ||
    Array.isArray(value.header) ||
    !isRecord(value.header) ||
    !hasOnlyKeys(value, ['header', 'ciphertext']) ||
    typeof value.ciphertext !== 'string' ||
    value.ciphertext.length >
      Math.ceil((vaultProtocolConstants.maxCiphertextBytes * 4) / 3)
  ) {
    return false;
  }

  const ciphertextLength = (() => {
    try {
      return fromBase64(value.ciphertext).length;
    } catch {
      return undefined;
    }
  })();
  if (ciphertextLength === undefined) {
    return false;
  }

  if (ciphertextLength > vaultProtocolConstants.maxCiphertextBytes) {
    return false;
  }

  if (
    !hasOnlyKeys(value.header, vaultProtocolConstants.wrapHeaderKeys) ||
    typeof value.header.purpose !== 'string' ||
    typeof value.header.accountId !== 'string' ||
    typeof value.header.workspaceId !== 'string' ||
    typeof value.header.vaultId !== 'string' ||
    typeof value.header.keyId !== 'string' ||
    typeof value.header.deviceId !== 'string' ||
    typeof value.header.credentialId !== 'string' ||
    typeof value.header.nonce !== 'string'
  ) {
    return false;
  }

  return (
    value.header.formatVersion === vaultProtocolConstants.vmkEnvelopeVersion &&
    value.header.cryptoSuite === vaultProtocolConstants.cryptoSuite &&
    fromBase64(value.header.nonce, vaultProtocolConstants.nonceLength)
      .length === vaultProtocolConstants.nonceLength
  );
};
