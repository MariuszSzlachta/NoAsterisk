import { describe, expect, it } from 'vitest';

import { deriveTransferKey } from '#shared/adapters/vault-protocol/trusted-device-enrollment/derive-transfer-key';
import type { EnrollmentContext } from '#shared/adapters/vault-protocol/trusted-device-enrollment/types';

const CONTEXT: EnrollmentContext = {
  accountId: 'account-1',
  workspaceId: 'workspace-1',
  vaultId: 'vault-1',
  keyId: 'key-1',
  oldDeviceId: 'old-device-1',
  newDeviceId: 'new-device-1',
};

describe('deriveTransferKey', () => {
  it('derives matching transfer keys for the two ECDH participants', async () => {
    const first = await crypto.subtle.generateKey(
      { name: 'ECDH', namedCurve: 'P-256' },
      false,
      ['deriveBits'],
    );
    const second = await crypto.subtle.generateKey(
      { name: 'ECDH', namedCurve: 'P-256' },
      false,
      ['deriveBits'],
    );

    const firstKey = await deriveTransferKey(
      first.privateKey,
      second.publicKey,
      'request-1',
      CONTEXT,
    );
    const secondKey = await deriveTransferKey(
      second.privateKey,
      first.publicKey,
      'request-1',
      CONTEXT,
    );
    const iv = new Uint8Array(12);
    const plaintext = new Uint8Array([4, 5, 6]);
    const ciphertext = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      firstKey,
      plaintext,
    );

    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      secondKey,
      ciphertext,
    );

    expect([...new Uint8Array(decrypted)]).toEqual([4, 5, 6]);
  });
});
