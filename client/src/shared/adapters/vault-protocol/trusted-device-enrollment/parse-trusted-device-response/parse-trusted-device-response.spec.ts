import { describe, expect, it } from 'vitest';

import { deviceSigningKey } from '#shared/adapters/vault-protocol/device-signing-key';
import { createTrustedDeviceRequest } from '#shared/adapters/vault-protocol/trusted-device-enrollment/create-trusted-device-request';
import { createTrustedDeviceResponse } from '#shared/adapters/vault-protocol/trusted-device-enrollment/create-trusted-device-response';
import { parseTrustedDeviceResponse } from '#shared/adapters/vault-protocol/trusted-device-enrollment/parse-trusted-device-response';

const CONTEXT = {
  accountId: 'account-1',
  workspaceId: 'workspace-1',
  vaultId: 'vault-1',
  keyId: 'key-1',
  oldDeviceId: 'old-device-1',
  newDeviceId: 'new-device-1',
};

describe('parseTrustedDeviceResponse', () => {
  it('parses a response generated for a valid trusted-device request', async () => {
    const request = await createTrustedDeviceRequest(CONTEXT);
    const signingKeyPair = await deviceSigningKey.generate();
    const signingPublicKey = await deviceSigningKey.exportPublicJwk(
      signingKeyPair.publicKey,
    );
    const response = await createTrustedDeviceResponse(
      request.request,
      new Uint8Array(32),
      signingKeyPair,
      signingPublicKey,
    );

    expect(parseTrustedDeviceResponse(response)).toEqual(response);
  });
});
