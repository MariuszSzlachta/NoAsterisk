import { encodeVaultRotationTranscript } from '@vault-protocol/domain/value-objects/vault-rotation-transcript/encode-transcript';

describe('encodeVaultRotationTranscript', () => {
  it('encodes the ordered fields as UTF-8 JSON bytes', () => {
    const fields = ['budgetflow/vault-rotation/v2', 2, 'account-1'];

    expect(
      new TextDecoder().decode(encodeVaultRotationTranscript(fields)),
    ).toBe(JSON.stringify(fields));
  });

  it('rejects a transcript exceeding the canonical message limit', () => {
    expect(() => encodeVaultRotationTranscript(['x'.repeat(65_537)])).toThrow(
      'exceeds limit',
    );
  });
});
