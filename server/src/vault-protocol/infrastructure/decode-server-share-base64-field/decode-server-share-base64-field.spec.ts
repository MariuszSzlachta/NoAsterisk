import { decodeServerShareBase64Field } from '@vault-protocol/infrastructure/decode-server-share-base64-field';

describe('decodeServerShareBase64Field', () => {
  it('decodes canonical base64 when it matches the expected byte length', () => {
    expect(
      decodeServerShareBase64Field(
        Buffer.from([1, 2, 3]).toString('base64'),
        3,
        'share',
      ),
    ).toEqual(Buffer.from([1, 2, 3]));
  });

  it('rejects malformed or incorrectly sized fields with the supplied label', () => {
    expect(() =>
      decodeServerShareBase64Field('not base64', 3, 'share'),
    ).toThrow('Invalid share');
    expect(() =>
      decodeServerShareBase64Field(
        Buffer.from([1, 2]).toString('base64'),
        3,
        'share',
      ),
    ).toThrow('Invalid share');
  });
});
