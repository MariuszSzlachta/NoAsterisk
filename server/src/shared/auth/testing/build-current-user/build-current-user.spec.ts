import { buildCurrentUser } from '@shared/auth/testing/build-current-user';

describe('buildCurrentUser', () => {
  it('creates a deterministic default user and applies typed overrides', () => {
    expect(buildCurrentUser()).toEqual({
      userId: 'user',
      workspaceId: 'workspace',
      role: 'member',
      authTime: 1000,
      amr: 'password',
    });
    expect(buildCurrentUser({ role: 'Admin', amr: 'webauthn' })).toMatchObject({
      role: 'Admin',
      amr: 'webauthn',
    });
  });
});
