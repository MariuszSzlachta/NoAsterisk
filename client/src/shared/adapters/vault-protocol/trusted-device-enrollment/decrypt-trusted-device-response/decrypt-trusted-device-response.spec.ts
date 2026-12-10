import { describe, expect, it } from 'vitest';

import { deviceSigningKey } from '#shared/adapters/vault-protocol/device-signing-key';
import { createTrustedDeviceRequest } from '#shared/adapters/vault-protocol/trusted-device-enrollment/create-trusted-device-request';
import { createTrustedDeviceResponse } from '#shared/adapters/vault-protocol/trusted-device-enrollment/create-trusted-device-response';
import { decryptTrustedDeviceResponse } from '#shared/adapters/vault-protocol/trusted-device-enrollment/decrypt-trusted-device-response';

const CONTEXT = {
  accountId: 'account-1',
  workspaceId: 'workspace-1',
  vaultId: 'vault-1',
  keyId: 'key-1',
  oldDeviceId: 'old-device-1',
  newDeviceId: 'new-device-1',
};

describe('decryptTrustedDeviceResponse', () => {
  it('returns the original VMK after signature verification and decryption', async () => {
    const request = await createTrustedDeviceRequest(CONTEXT);
    const signingKeyPair = await deviceSigningKey.generate();
    const signingPublicKey = await deviceSigningKey.exportPublicJwk(
      signingKeyPair.publicKey,
    );
    const vmk = Uint8Array.from({ length: 32 }, () => 42);
    const response = await createTrustedDeviceResponse(
      request.request,
      vmk,
      signingKeyPair,
      signingPublicKey,
    );

    const restored = await decryptTrustedDeviceResponse(
      response,
      request.request,
      request.privateKey,
      signingPublicKey,
    );

    expect(restored).toEqual(vmk);
    // Both fixture and recovered key bytes are cleared after the assertion.
    vmk.fill(0);
    restored.fill(0);
  });
});
