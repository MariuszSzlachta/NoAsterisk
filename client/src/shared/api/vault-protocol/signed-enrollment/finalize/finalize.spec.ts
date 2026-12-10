import { describe, expect, it, vi } from 'vitest';

import type { SignedEnrollmentFinalization } from '#shared/adapters/vault-protocol/enrollment-transcript';
import { apiClient } from '#shared/api';
import { finalizeSignedEnrollment } from '#shared/api/vault-protocol/signed-enrollment/finalize';

vi.mock('#shared/api', () => ({
  apiClient: { post: vi.fn<typeof apiClient.post>() },
}));
const postRequest = vi.spyOn(apiClient, 'post');

describe('finalizeSignedEnrollment', () => {
  it('sends the signed finalization proof to the enrollment route', async () => {
    const finalization: SignedEnrollmentFinalization = {
      purpose: 'recovery',
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceId: 'device-1',
      challenge: 'challenge-1',
      deviceEnvelope: 'opaque-envelope',
      deviceSignature: 'a'.repeat(128),
      recoverySignature: 'b'.repeat(128),
    };

    await finalizeSignedEnrollment(finalization);

    expect(postRequest).toHaveBeenCalledWith(
      '/users/me/vault/enrollment/v2/finalize',
      finalization,
    );
  });
});
