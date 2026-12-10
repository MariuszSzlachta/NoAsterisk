import { matchesWebauthnUserHandle } from '@vault-protocol/application/webauthn-user-handle/matches-webauthn-user-handle';

describe('matchesWebauthnUserHandle', () => {
  it('accepts a missing user handle', () => {
    expect(matchesWebauthnUserHandle('user-1', undefined)).toBe(true);
  });

  it('accepts the encoded user ID', () => {
    expect(matchesWebauthnUserHandle('user-1', 'dXNlci0x')).toBe(true);
  });

  it('rejects a handle for a different user ID', () => {
    expect(matchesWebauthnUserHandle('user-1', 'dXNlci0y')).toBe(false);
  });
});
