import { DomainError } from '@budget/domain';
import { assertVaultRotationTranscriptSnapshot } from '@vault-protocol/domain/value-objects/vault-rotation-transcript/assert-snapshot';
import { createVaultRotationTranscriptFixtures } from '@vault-protocol/domain/value-objects/vault-rotation-transcript/__test-helpers__/create-vault-rotation-transcript-fixtures';

describe('assertVaultRotationTranscriptSnapshot', () => {
  it('accepts a valid rotation snapshot', () => {
    const { snapshot } = createVaultRotationTranscriptFixtures();

    expect(() => {
      assertVaultRotationTranscriptSnapshot(snapshot);
    }).not.toThrow();
  });

  it('rejects reused key identity in a rotation snapshot', () => {
    const { snapshot } = createVaultRotationTranscriptFixtures();

    expect(() => {
      assertVaultRotationTranscriptSnapshot({
        ...snapshot,
        currentKeyId: snapshot.nextKeyId,
      });
    }).toThrow(DomainError);
  });
});
