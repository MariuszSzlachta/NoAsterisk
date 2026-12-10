import { buildVaultRotationTranscript } from '@vault-protocol/testing/buildVaultRotationTranscript';
import { buildVaultSignatureFixture } from '@vault-protocol/testing/build-vault-signature-fixture';
import { signVaultRotation } from '@vault-protocol/testing/signVaultRotation';

describe('signVaultRotation', () => {
  it('creates a rotation command scoped to the transcript with both signatures', () => {
    const transcript = buildVaultRotationTranscript();
    const command = signVaultRotation(transcript, buildVaultSignatureFixture());

    expect(command).toMatchObject({
      user: {
        userId: transcript.snapshot.accountId,
        workspaceId: transcript.snapshot.workspaceId,
        role: 'Member',
        amr: 'password',
      },
      transcript: transcript.snapshot,
    });
    expect(command.deviceSignature).toHaveLength(128);
    expect(command.recoverySignature).toHaveLength(128);
  });
});
