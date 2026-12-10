import { buildVaultRotationTranscript } from '@vault-protocol/testing/buildVaultRotationTranscript';

describe('buildVaultRotationTranscript', () => {
  it('creates a valid transcript and supports explicit snapshot overrides', () => {
    expect(buildVaultRotationTranscript().snapshot).toMatchObject({
      accountId: '00000000-0000-4000-8000-000000000001',
      currentKeyId: 'current-key',
      nextKeyId: 'next-key',
      envelopePurpose: 'device-wrap',
    });
    expect(
      buildVaultRotationTranscript({ nextKeyId: 'override-key' }).snapshot
        .nextKeyId,
    ).toBe('override-key');
  });
});
