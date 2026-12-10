import { signedEnrollmentStorageSchema } from '@vault-protocol/infrastructure/mappers/map-signed-enrollment/signed-enrollment-storage-schema';

describe('signedEnrollmentStorageSchema', () => {
  it('accepts a pending initial enrollment with its persisted state', () => {
    expect(
      signedEnrollmentStorageSchema.safeParse({
        intent: {
          purpose: 'initial',
          accountId: 'account-1',
          workspaceId: 'workspace-1',
          vaultId: 'vault-1',
          keyId: 'key-1',
          deviceId: 'device-1',
          challenge: 'challenge-1',
          createdAt: 1,
          expiresAt: 2,
          signingPublicKey: 'signing-key',
          recoveryPublicKey: 'recovery-key',
          deviceEnvelope: 'opaque-envelope',
        },
        state: { kind: 'pending' },
      }).success,
    ).toBe(true);
  });

  it('rejects unknown persisted intent fields', () => {
    expect(
      signedEnrollmentStorageSchema.safeParse({
        intent: {
          purpose: 'initial',
          accountId: 'account-1',
          workspaceId: 'workspace-1',
          vaultId: 'vault-1',
          keyId: 'key-1',
          deviceId: 'device-1',
          challenge: 'challenge-1',
          createdAt: 1,
          expiresAt: 2,
          signingPublicKey: 'signing-key',
          recoveryPublicKey: 'recovery-key',
          deviceEnvelope: 'opaque-envelope',
          unexpected: true,
        },
        state: { kind: 'pending' },
      }).success,
    ).toBe(false);
  });
});
