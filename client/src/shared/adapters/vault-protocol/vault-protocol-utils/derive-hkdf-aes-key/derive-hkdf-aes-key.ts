import { vaultProtocolConstants } from '#shared/adapters/vault-protocol/vault-protocol-constants';
import { asBuffer } from '#shared/adapters/vault-protocol/vault-protocol-utils/as-buffer';

export const deriveHkdfAesKey = async (
  material: CryptoKey,
  salt: Uint8Array,
  info: Uint8Array,
): Promise<CryptoKey> =>
  crypto.subtle.deriveKey(
    {
      name: vaultProtocolConstants.hkdfAlgorithm,
      salt: asBuffer(salt),
      info: asBuffer(info),
      hash: vaultProtocolConstants.sha256Algorithm,
    },
    material,
    {
      name: vaultProtocolConstants.aesAlgorithm,
      length: vaultProtocolConstants.aesKeyLength,
    },
    false,
    ['encrypt', 'decrypt'],
  );
