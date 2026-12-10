import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '#shared/api';
import { passkeyUnlockApi } from '#shared/api/vault-protocol/passkey-unlock';

vi.mock('#shared/api', () => ({
  apiClient: { post: vi.fn<typeof apiClient.post>() },
}));
const postRequest = vi.spyOn(apiClient, 'post');

describe('passkeyUnlockApi', () => {
  beforeEach(() => vi.clearAllMocks());

  it('sends only the opaque envelope and public context', async () => {
    postRequest.mockResolvedValue(undefined);

    await passkeyUnlockApi.enable({
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceId: 'device-1',
      passkeyEnvelope: '{"header":{},"ciphertext":"opaque"}',
    });

    expect(postRequest).toHaveBeenCalledWith(
      '/users/me/vault/security/passkey/enable',
      {
        vaultId: 'vault-1',
        keyId: 'key-1',
        deviceId: 'device-1',
        passkeyEnvelope: '{"header":{},"ciphertext":"opaque"}',
        recoveryConfirmed: true,
      },
    );
  });
});
