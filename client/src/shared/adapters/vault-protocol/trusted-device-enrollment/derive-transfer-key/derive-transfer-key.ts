import { copyBytesToArrayBuffer } from '#shared/adapters/vault-protocol/trusted-device-enrollment/copy-bytes-to-array-buffer';
import { encodeUtf8 } from '#shared/adapters/vault-protocol/trusted-device-enrollment/encode-utf8';
import { TRUSTED_DEVICE_ENROLLMENT_CONSTANTS } from '#shared/adapters/vault-protocol/trusted-device-enrollment/protocol-constants';
import type { EnrollmentContext } from '#shared/adapters/vault-protocol/trusted-device-enrollment/types';
import { vaultProtocolUtils } from '#shared/adapters/vault-protocol/vault-protocol-utils';

export const deriveTransferKey = async (
  privateKey: CryptoKey,
  publicKey: CryptoKey,
  requestId: string,
  context: EnrollmentContext,
): Promise<CryptoKey> => {
  const shared = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: 'ECDH', public: publicKey },
      privateKey,
      256,
    ),
  );
  try {
    const material = await crypto.subtle.importKey(
      'raw',
      copyBytesToArrayBuffer(shared),
      'HKDF',
      false,
      ['deriveKey'],
    );
    return await crypto.subtle.deriveKey(
      {
        name: 'HKDF',
        hash: 'SHA-256',
        salt: copyBytesToArrayBuffer(encodeUtf8(requestId)),
        info: copyBytesToArrayBuffer(
          encodeUtf8(
            vaultProtocolUtils.canonicalize({
              domain: TRUSTED_DEVICE_ENROLLMENT_CONSTANTS.domain,
              ...context,
            }),
          ),
        ),
      },
      material,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    );
  } finally {
    // The ECDH shared secret is only needed as HKDF input and is cleared on every exit.
    shared.fill(0);
  }
};
