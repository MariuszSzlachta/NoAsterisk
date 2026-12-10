import { encodeWebauthnUserHandle } from '@vault-protocol/application/webauthn-user-handle/encode-webauthn-user-handle';

describe('encodeWebauthnUserHandle', () => {
  it('encodes a user ID as UTF-8 base64url', () => {
    expect(encodeWebauthnUserHandle('user-1')).toBe('dXNlci0x');
  });

  it('encodes non-ASCII user IDs as UTF-8', () => {
    expect(encodeWebauthnUserHandle('żółć')).toBe('xbzDs8WCxIc');
  });
});
