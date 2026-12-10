import { buildSignedEnrollmentRepositoryDouble } from '@vault-protocol/testing/build-signed-enrollment-repository-double';
import type { SignedEnrollmentFinalization } from '@vault-protocol/domain/entities/signed-enrollment';

describe('buildSignedEnrollmentRepositoryDouble', () => {
  it('prepares a pending recovery enrollment and provides async no-op operations', async (): Promise<void> => {
    const repository = buildSignedEnrollmentRepositoryDouble();
    const enrollment = await repository.prepare(
      {
        purpose: 'recovery',
        accountId: 'account',
        workspaceId: 'workspace',
        vaultId: 'vault',
        keyId: 'key',
        deviceId: 'device',
        recoveryPublicKey: 'a'.repeat(64),
        signingPublicKey: '{"public":"device"}',
      },
      61_000,
    );

    expect(enrollment.snapshot).toMatchObject({
      state: { kind: 'pending' },
      intent: { purpose: 'recovery', accountId: 'account' },
    });
    const intent = enrollment.snapshot.intent;
    const finalized = {
      accountId: intent.accountId,
      workspaceId: intent.workspaceId,
      vaultId: intent.vaultId,
      keyId: intent.keyId,
      deviceId: intent.deviceId,
      challenge: intent.challenge,
      deviceEnvelope: intent.deviceEnvelope,
      purpose: 'recovery',
      authDeadline: 61_000,
      deviceSignature: 'b'.repeat(128),
      recoverySignature: 'c'.repeat(128),
    } satisfies SignedEnrollmentFinalization;
    const confirmation = {
      accountId: intent.accountId,
      workspaceId: intent.workspaceId,
      vaultId: intent.vaultId,
      keyId: intent.keyId,
      deviceId: intent.deviceId,
      challenge: intent.challenge,
      digest: 'd'.repeat(64),
      signature: 'e'.repeat(128),
      authDeadline: 61_000,
    };

    await expect(repository.finalize(finalized)).resolves.toBeUndefined();
    await expect(repository.confirm(confirmation)).resolves.toBeUndefined();
  });
});
