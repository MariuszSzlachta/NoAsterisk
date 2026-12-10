import { tokenPayloadSchema } from '@auth/domain/token-payload/token-payload-schema';

describe('tokenPayloadSchema', () => {
  it('accepts standard timestamps on a valid token payload', () => {
    expect(
      tokenPayloadSchema.safeParse({
        sub: 'user-1',
        workspaceId: 'workspace-1',
        role: 'Member',
        tokenVersion: 0,
        iat: 1,
        exp: 2,
      }).success,
    ).toBe(true);
  });

  it('rejects unknown claims', () => {
    expect(
      tokenPayloadSchema.safeParse({
        sub: 'user-1',
        workspaceId: 'workspace-1',
        role: 'Member',
        tokenVersion: 0,
        unexpected: true,
      }).success,
    ).toBe(false);
  });
});
