import { DomainError } from '@budget/domain';
import { VaultRotationTranscript } from '@vault-protocol/domain/value-objects/vault-rotation-transcript';
import { createVaultRotationTranscriptFixtures } from '@vault-protocol/domain/value-objects/vault-rotation-transcript/__test-helpers__/create-vault-rotation-transcript-fixtures';

describe('VaultRotationTranscript', () => {
  const { snapshot, invalidSnapshots } =
    createVaultRotationTranscriptFixtures();

  it('encodes the complete ordered rotation transcript', () => {
    const transcript = new VaultRotationTranscript(snapshot);
    const encoded = new TextDecoder().decode(transcript.toSigningBytes());

    expect(JSON.parse(encoded)).toEqual([
      'budgetflow/vault-rotation/v2',
      2,
      'HKDF-SHA256/AES-256-GCM',
      'account-1',
      'workspace-1',
      'vault-1',
      'device-1',
      'key-1',
      'key-2',
      snapshot.challenge,
      new Date(snapshot.expiresAt).toISOString(),
      'a'.repeat(64),
      'b'.repeat(64),
      snapshot.signingPublicKey,
      'device-wrap',
      'opaque-device-envelope',
      null,
    ]);
  });

  it.each(invalidSnapshots)(
    'rejects an invalid or ambiguous snapshot',
    (invalid) => {
      expect(() => new VaultRotationTranscript(invalid)).toThrow(DomainError);
    },
  );

  it('rejects a transcript that exceeds the canonical message limit', () => {
    expect(() =>
      new VaultRotationTranscript({
        ...snapshot,
        envelope: 'x'.repeat(128 * 1024),
      }).toSigningBytes(),
    ).toThrow('exceeds limit');
  });
});
