import { encodeWebauthnPublicKey } from '@vault-protocol/infrastructure/repositories/postgres-webauthn-credential/encode-webauthn-public-key/encode-webauthn-public-key';

describe('encodeWebauthnPublicKey', () => {
  it('encodes bytes as base64', () => {
    expect(encodeWebauthnPublicKey(new Uint8Array([0, 1, 255]))).toBe('AAH/');
  });
});
