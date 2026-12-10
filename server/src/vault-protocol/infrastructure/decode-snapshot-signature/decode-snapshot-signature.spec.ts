import { decodeSnapshotSignature } from '@vault-protocol/infrastructure/decode-snapshot-signature';

describe('decodeSnapshotSignature', () => {
  it('decodes a valid base64 signature', () => {
    expect(decodeSnapshotSignature('AQID')).toEqual(new Uint8Array([1, 2, 3]));
  });

  it('rejects invalid base64 with the protocol message', () => {
    expect(() => decodeSnapshotSignature('!')).toThrow(
      'Invalid snapshot signature',
    );
  });
});
