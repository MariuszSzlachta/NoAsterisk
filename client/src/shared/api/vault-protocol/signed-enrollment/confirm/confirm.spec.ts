import { describe, expect, it, vi } from 'vitest';

import type { SignedEnrollmentConfirmation } from '#shared/adapters/vault-protocol/enrollment-transcript';
import { apiClient } from '#shared/api';
import { confirmSignedEnrollment } from '#shared/api/vault-protocol/signed-enrollment/confirm';

vi.mock('#shared/api', () => ({
  apiClient: { post: vi.fn<typeof apiClient.post>() },
}));
const postRequest = vi.spyOn(apiClient, 'post');

describe('confirmSignedEnrollment', () => {
  it('sends the locally signed initialization confirmation', async () => {
    const confirmation: SignedEnrollmentConfirmation = {
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceId: 'device-1',
      challenge: 'challenge-1',
      digest: 'a'.repeat(64),
      signature: 'b'.repeat(128),
    };

    await confirmSignedEnrollment(confirmation);

    expect(postRequest).toHaveBeenCalledWith(
      '/users/me/vault/enrollment/v2/confirm',
      confirmation,
    );
  });
});
