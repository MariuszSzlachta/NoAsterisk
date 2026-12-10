import { enableHighSecurityTestUser } from '@vault-protocol/application/enable-high-security.handler/test-user';

describe('enableHighSecurityTestUser', () => {
  it('uses the synthetic workspace and WebAuthn authentication context', () => {
    expect(enableHighSecurityTestUser).toMatchObject({
      userId: 'user-1',
      workspaceId: 'workspace-1',
      role: 'Member',
      amr: 'webauthn',
    });
    expect(enableHighSecurityTestUser.authTime).toBeLessThanOrEqual(Date.now());
  });
});
