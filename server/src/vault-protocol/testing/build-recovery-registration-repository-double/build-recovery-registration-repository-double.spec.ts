import { buildRecoveryRegistrationRepositoryDouble } from '@vault-protocol/testing/build-recovery-registration-repository-double';

describe('buildRecoveryRegistrationRepositoryDouble', () => {
  it('returns the supplied registration from its repository operations', async (): Promise<void> => {
    const repository = buildRecoveryRegistrationRepositoryDouble();
    const request = {
      userId: '00000000-0000-4000-8000-000000000002',
      workspaceId: '00000000-0000-4000-8000-000000000003',
      vaultId: '00000000-0000-4000-8000-000000000004',
      keyId: 'test-key',
      deviceId: 'test-device',
      recoveryPublicKey:
        'd75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a',
    };
    const registration = await repository.prepare(request);

    expect(registration).toMatchObject({
      snapshot: { userId: '00000000-0000-4000-8000-000000000002' },
    });
    await expect(
      repository.findPending(request, registration.snapshot.challenge),
    ).resolves.toBe(registration);
    await expect(
      repository.register(registration, 61_000),
    ).resolves.toBeUndefined();
  });
});
