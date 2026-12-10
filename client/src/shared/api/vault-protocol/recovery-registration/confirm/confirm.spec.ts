import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '#shared/api';
import { confirmRecoveryRegistration } from '#shared/api/vault-protocol/recovery-registration/confirm';
import type { RecoveryRegistrationConfirmation } from '#shared/api/vault-protocol/recovery-registration/types';

vi.mock('#shared/api', () => ({
  apiClient: { post: vi.fn<typeof apiClient.post>() },
}));
const postRequest = vi.spyOn(apiClient, 'post');

describe('confirmRecoveryRegistration', () => {
  beforeEach(() => vi.clearAllMocks());

  it('sends the signed confirmation with its request signal', async () => {
    const confirmation: RecoveryRegistrationConfirmation = {
      challenge: 'challenge-1',
      deviceId: 'device-1',
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceSignature: 'a'.repeat(128),
      recoverySignature: 'b'.repeat(128),
    };
    const controller = new AbortController();

    await confirmRecoveryRegistration(confirmation, controller.signal);

    expect(postRequest).toHaveBeenCalledWith(
      '/users/me/vault/recovery-authority/confirm',
      confirmation,
      { signal: controller.signal },
    );
  });
});
