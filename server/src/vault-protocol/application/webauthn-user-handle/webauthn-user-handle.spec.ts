import { webauthnUserHandle } from '@vault-protocol/application/webauthn-user-handle';

describe('webauthnUserHandle', () => {
  it('exposes the user-handle matching policy', () => {
    expect(webauthnUserHandle.matches('user-1', 'dXNlci0x')).toBe(true);
  });
});
