import { SignedEnrollment } from '@vault-protocol/domain/entities/signed-enrollment';
import { buildEnrollmentTranscript } from '@vault-protocol/testing/build-enrollment-transcript';
import { buildVaultSignatureFixture } from '@vault-protocol/testing/build-vault-signature-fixture';
import { signSignedEnrollment } from '@vault-protocol/testing/sign-signed-enrollment';

describe('signSignedEnrollment', () => {
  it('creates a recovery finalization for the pending enrollment', () => {
    const intent = buildEnrollmentTranscript();
    const enrollment = new SignedEnrollment(
      { intent, state: { kind: 'pending' } },
      new Uint8Array(32),
    );
    const finalized = signSignedEnrollment(
      enrollment,
      buildVaultSignatureFixture(),
    );

    expect(finalized).toMatchObject({
      accountId: intent.accountId,
      workspaceId: intent.workspaceId,
      vaultId: intent.vaultId,
      keyId: intent.keyId,
      deviceId: intent.deviceId,
      challenge: intent.challenge,
      purpose: 'recovery',
    });
    if (finalized.purpose !== 'recovery') {
      throw new Error('Expected recovery enrollment finalization');
    }

    expect(finalized.deviceSignature).toHaveLength(128);
    expect(finalized.recoverySignature).toHaveLength(128);
  });
});
