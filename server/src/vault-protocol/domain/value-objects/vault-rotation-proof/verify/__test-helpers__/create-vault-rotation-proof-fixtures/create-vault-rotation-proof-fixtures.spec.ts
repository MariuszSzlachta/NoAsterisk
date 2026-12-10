import { createVaultRotationProofFixtures } from '@vault-protocol/domain/value-objects/vault-rotation-proof/verify/__test-helpers__/create-vault-rotation-proof-fixtures';

describe('createVaultRotationProofFixtures', () => {
  it('creates a transcript and a proof with both signature fields', () => {
    const fixtures = createVaultRotationProofFixtures();

    expect(fixtures.transcript.snapshot.envelopePurpose).toBe('device-wrap');
    expect(fixtures.proof).toEqual({
      deviceSignature: 'device-signature',
      recoverySignature: 'recovery-signature',
    });
  });
});
