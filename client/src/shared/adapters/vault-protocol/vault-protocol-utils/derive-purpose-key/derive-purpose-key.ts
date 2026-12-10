import { vaultProtocolConstants } from '#shared/adapters/vault-protocol/vault-protocol-constants';
import { asBuffer } from '#shared/adapters/vault-protocol/vault-protocol-utils/as-buffer';
import { encode } from '#shared/adapters/vault-protocol/vault-protocol-utils/encode';

export const derivePurposeKey = async (
  vmk: Uint8Array,
  salt: string,
  label: string,
): Promise<CryptoKey> => {
  const material = await crypto.subtle.importKey(
    'raw',
    asBuffer(vmk),
    vaultProtocolConstants.hkdfAlgorithm,
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    {
      name: vaultProtocolConstants.hkdfAlgorithm,
      salt: asBuffer(encode(salt)),
      info: asBuffer(encode(label)),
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
};
