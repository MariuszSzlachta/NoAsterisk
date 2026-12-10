import { DomainError } from '@budget/domain';
import { verifyVaultRotationProof } from '@vault-protocol/domain/value-objects/vault-rotation-proof';
import { createVaultRotationProofFixtures } from '@vault-protocol/domain/value-objects/vault-rotation-proof/verify/__test-helpers__/create-vault-rotation-proof-fixtures';

describe('verifyVaultRotationProof', () => {
  const { transcript, proof } = createVaultRotationProofFixtures();

  it('verifies both signatures over one exact transcript', async () => {
    const verifier = {
      verifyDevice: jest.fn().mockResolvedValue(true),
      verifyRecovery: jest.fn().mockResolvedValue(true),
    };

    await expect(
      verifyVaultRotationProof(transcript, proof, verifier),
    ).resolves.toBeUndefined();
    const message = transcript.toSigningBytes();
    expect(verifier.verifyDevice).toHaveBeenCalledWith(
      transcript.snapshot.signingPublicKey,
      message,
      proof.deviceSignature,
    );
    expect(verifier.verifyRecovery).toHaveBeenCalledWith(
      transcript.snapshot.currentRecoveryPublicKey,
      message,
      proof.recoverySignature,
    );
  });

  it('does not attempt the recovery proof when device proof fails', async () => {
    const verifier = {
      verifyDevice: jest.fn().mockResolvedValue(false),
      verifyRecovery: jest.fn().mockResolvedValue(true),
    };

    await expect(
      verifyVaultRotationProof(transcript, proof, verifier),
    ).rejects.toBeInstanceOf(DomainError);
    expect(verifier.verifyRecovery).not.toHaveBeenCalled();
  });

  it('rejects an invalid recovery proof', async () => {
    const verifier = {
      verifyDevice: jest.fn().mockResolvedValue(true),
      verifyRecovery: jest.fn().mockResolvedValue(false),
    };

    await expect(
      verifyVaultRotationProof(transcript, proof, verifier),
    ).rejects.toThrow('Invalid vault rotation authorization');
  });
});
