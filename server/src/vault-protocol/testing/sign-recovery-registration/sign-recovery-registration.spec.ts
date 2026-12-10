import { RecoveryAuthorityRegistration } from '@vault-protocol/domain/entities/recovery-authority-registration';
import { buildRecoveryRegistration } from '@vault-protocol/testing/build-recovery-registration';
import { buildVaultSignatureFixture } from '@vault-protocol/testing/build-vault-signature-fixture';
import { signRecoveryRegistration } from '@vault-protocol/testing/sign-recovery-registration';

describe('signRecoveryRegistration', () => {
  it('creates a confirmation command for the registration and both signatures', () => {
    const registration = new RecoveryAuthorityRegistration(
      buildRecoveryRegistration(),
    );
    const command = signRecoveryRegistration(
      registration,
      buildVaultSignatureFixture(),
    );

    expect(command).toMatchObject({
      user: {
        userId: registration.snapshot.userId,
        workspaceId: registration.snapshot.workspaceId,
        role: 'Member',
      },
      vaultId: registration.snapshot.vaultId,
      keyId: registration.snapshot.keyId,
      deviceId: registration.snapshot.deviceId,
      challenge: registration.snapshot.challenge,
    });
    expect(command.deviceSignature).toHaveLength(128);
    expect(command.recoverySignature).toHaveLength(128);
  });
});
