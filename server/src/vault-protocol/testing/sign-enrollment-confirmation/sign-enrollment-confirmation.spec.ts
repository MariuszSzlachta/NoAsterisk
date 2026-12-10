import { SignedEnrollment } from '@vault-protocol/domain/entities/signed-enrollment';
import { buildEnrollmentTranscript } from '@vault-protocol/testing/build-enrollment-transcript';
import { buildVaultSignatureFixture } from '@vault-protocol/testing/build-vault-signature-fixture';
import { signEnrollmentConfirmation } from '@vault-protocol/testing/sign-enrollment-confirmation';
import { signSignedEnrollment } from '@vault-protocol/testing/sign-signed-enrollment';

describe('signEnrollmentConfirmation', () => {
  it('creates confirmation for the finalized enrollment', () => {
    const intent = buildEnrollmentTranscript();
    const enrollment = new SignedEnrollment(
      { intent, state: { kind: 'pending' } },
      new Uint8Array(32),
    );
    const fixture = buildVaultSignatureFixture();
    const finalized = signSignedEnrollment(enrollment, fixture);
    const confirmation = signEnrollmentConfirmation(
      enrollment,
      finalized,
      fixture,
    );

    expect(confirmation).toMatchObject({
      accountId: intent.accountId,
      workspaceId: intent.workspaceId,
      vaultId: intent.vaultId,
      keyId: intent.keyId,
      deviceId: intent.deviceId,
      challenge: intent.challenge,
      authDeadline: finalized.authDeadline,
    });
    expect(confirmation.digest).toHaveLength(64);
    expect(confirmation.signature).toHaveLength(128);
  });
});
