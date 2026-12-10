import { describe, expect, it, vi } from 'vitest';

import { allowlistedWebauthnDto } from '#shared/adapters/webauthn/allowlisted-webauthn-dto';
import { apiClient } from '#shared/api';
import { webauthnCredentials } from '#shared/api/vault-protocol/webauthn-credentials';

vi.mock('#shared/api', () => ({
  apiClient: { post: vi.fn<typeof apiClient.post>() },
}));
const postRequest = vi.spyOn(apiClient, 'post');
vi.mock('#shared/adapters/webauthn/allowlisted-webauthn-dto', () => ({
  allowlistedWebauthnDto: {
    serializeRegistration: vi.fn<
      typeof allowlistedWebauthnDto.serializeRegistration
    >(() => ({
      id: 'credential',
      rawId: 'raw',
      type: 'public-key',
      response: { clientDataJSON: 'client', attestationObject: 'attestation' },
    })),
  },
}));

describe('webauthnCredentials', () => {
  it('uses explicit registration fields and forwards only the allowlisted DTO', async () => {
    postRequest.mockResolvedValueOnce({
      challenge: 'Y2hhbGxlbmdl',
      rp: { name: 'NoAsterisk', id: 'localhost' },
      user: { id: 'dXNlcg', name: 'user@example.com', displayName: 'User' },
      pubKeyCredParams: [{ alg: -7, type: 'public-key' }],
    });
    const credential: Credential = {
      id: 'credential',
      type: 'public-key',
    };
    vi.stubGlobal('navigator', {
      credentials: {
        create: vi
          .fn<() => Promise<Credential | null>>()
          .mockResolvedValue(credential),
      },
    });

    await webauthnCredentials.register({
      vaultId: 'vault-1',
      deviceId: 'device-1',
    });

    expect(postRequest).toHaveBeenNthCalledWith(
      2,
      '/users/me/vault/webauthn/credentials/registration/verify',
      expect.objectContaining({
        challenge: 'Y2hhbGxlbmdl',
        credential: {
          id: 'credential',
          rawId: 'raw',
          type: 'public-key',
          response: {
            clientDataJSON: 'client',
            attestationObject: 'attestation',
          },
        },
      }),
    );
  });
});
