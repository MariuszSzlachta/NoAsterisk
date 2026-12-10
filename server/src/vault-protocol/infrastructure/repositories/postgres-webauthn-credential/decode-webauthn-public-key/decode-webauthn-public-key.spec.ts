import { decodeWebauthnPublicKey } from '@vault-protocol/infrastructure/repositories/postgres-webauthn-credential/decode-webauthn-public-key/decode-webauthn-public-key';

describe('decodeWebauthnPublicKey', () => {
  it('decodes base64 into bytes', () => {
    expect(decodeWebauthnPublicKey('AAH/')).toEqual(
      new Uint8Array([0, 1, 255]),
    );
  });
});
