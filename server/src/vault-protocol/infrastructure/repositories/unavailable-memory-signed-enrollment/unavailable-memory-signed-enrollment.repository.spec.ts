import { UnavailableMemorySignedEnrollmentRepository } from '@vault-protocol/infrastructure/repositories/unavailable-memory-signed-enrollment';
import { buildEnrollmentTranscript } from '@vault-protocol/testing/build-enrollment-transcript';

describe('UnavailableMemorySignedEnrollmentRepository', () => {
  it('fails closed when preparing an enrollment', async () => {
    const repository = new UnavailableMemorySignedEnrollmentRepository();
    const {
      purpose,
      accountId,
      workspaceId,
      vaultId,
      keyId,
      deviceId,
      recoveryPublicKey,
      signingPublicKey,
    } = buildEnrollmentTranscript();

    await expect(
      repository.prepare(
        {
          purpose,
          accountId,
          workspaceId,
          vaultId,
          keyId,
          deviceId,
          recoveryPublicKey,
          signingPublicKey,
        },
        61_000,
      ),
    ).rejects.toThrow('Enrollment unavailable');
  });
});
