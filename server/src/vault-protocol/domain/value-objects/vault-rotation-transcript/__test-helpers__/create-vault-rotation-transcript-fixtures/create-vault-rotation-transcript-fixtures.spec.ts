import { createVaultRotationTranscriptFixtures } from '@vault-protocol/domain/value-objects/vault-rotation-transcript/__test-helpers__/create-vault-rotation-transcript-fixtures';

describe('createVaultRotationTranscriptFixtures', () => {
  it('creates a live baseline and distinct invalid boundary cases', () => {
    const fixtures = createVaultRotationTranscriptFixtures();

    expect(fixtures.snapshot.expiresAt).toBeGreaterThan(Date.now());
    expect(fixtures.snapshot.envelopePurpose).toBe('device-wrap');
    expect(fixtures.invalidSnapshots).toHaveLength(5);
    expect(fixtures.invalidSnapshots[0]?.currentKeyId).toBe(
      fixtures.snapshot.nextKeyId,
    );
    expect(fixtures.invalidSnapshots[2]?.challenge).toBe('!'.repeat(43));
  });
});
