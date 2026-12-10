import { vaultProtocolConstants } from '#shared/adapters/vault-protocol/vault-protocol-constants';
import { asBuffer } from '#shared/adapters/vault-protocol/vault-protocol-utils/as-buffer';
import { encode } from '#shared/adapters/vault-protocol/vault-protocol-utils/encode';
import { toBase64 } from '#shared/adapters/vault-protocol/vault-protocol-utils/to-base64';
import type { RecordEnvelopeHeader } from '#shared/adapters/vault-protocol/vault-protocol-utils/types';

export const encrypt = async (
  plaintext: string,
  aad: Uint8Array,
  key: CryptoKey,
  nonce = crypto.getRandomValues(
    new Uint8Array(vaultProtocolConstants.nonceLength),
  ),
): Promise<{
  readonly header: Pick<
    RecordEnvelopeHeader,
    'formatVersion' | 'cryptoSuite' | 'nonce'
  >;
  readonly ciphertext: string;
}> => {
  const bytes = encode(plaintext);
  if (bytes.length > vaultProtocolConstants.maxPlaintextBytes) {
    throw new Error('Plaintext exceeds protocol limit');
  }

  const ciphertext = await crypto.subtle.encrypt(
    {
      name: vaultProtocolConstants.aesAlgorithm,
      iv: asBuffer(nonce),
      additionalData: asBuffer(aad),
    },
    key,
    asBuffer(bytes),
  );
  return {
    header: {
      formatVersion: vaultProtocolConstants.protocolVersion,
      cryptoSuite: vaultProtocolConstants.cryptoSuite,
      nonce: toBase64(nonce),
    },
    ciphertext: toBase64(new Uint8Array(ciphertext)),
  };
};
