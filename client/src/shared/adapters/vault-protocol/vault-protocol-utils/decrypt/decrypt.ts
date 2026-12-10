import { vaultProtocolConstants } from '#shared/adapters/vault-protocol/vault-protocol-constants';
import { asBuffer } from '#shared/adapters/vault-protocol/vault-protocol-utils/as-buffer';
import { decode } from '#shared/adapters/vault-protocol/vault-protocol-utils/decode';
import { fromBase64 } from '#shared/adapters/vault-protocol/vault-protocol-utils/from-base64';

export const decrypt = async (
  ciphertext: string,
  nonceValue: string,
  aad: Uint8Array,
  key: CryptoKey,
): Promise<string> => {
  const plaintext = await crypto.subtle.decrypt(
    {
      name: vaultProtocolConstants.aesAlgorithm,
      iv: asBuffer(fromBase64(nonceValue)),
      additionalData: asBuffer(aad),
    },
    key,
    asBuffer(fromBase64(ciphertext)),
  );
  if (plaintext.byteLength > vaultProtocolConstants.maxPlaintextBytes) {
    throw new Error('Plaintext exceeds protocol limit');
  }

  return decode(new Uint8Array(plaintext));
};
