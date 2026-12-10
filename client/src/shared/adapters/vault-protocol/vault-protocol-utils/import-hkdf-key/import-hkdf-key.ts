import { vaultProtocolConstants } from '#shared/adapters/vault-protocol/vault-protocol-constants';
import { asBuffer } from '#shared/adapters/vault-protocol/vault-protocol-utils/as-buffer';

export const importHkdfKey = async (material: Uint8Array): Promise<CryptoKey> =>
  crypto.subtle.importKey(
    'raw',
    asBuffer(material),
    vaultProtocolConstants.hkdfAlgorithm,
    false,
    ['deriveKey'],
  );
