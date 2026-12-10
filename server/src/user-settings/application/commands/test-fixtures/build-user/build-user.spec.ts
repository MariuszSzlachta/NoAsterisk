import { UserRole } from '@auth/domain/user-role.enum';
import { buildUser } from '@user-settings/application/commands/test-fixtures/build-user';

describe('buildUser', () => {
  it('builds a default member with a stable identity and workspace', () => {
    const user = buildUser();

    expect(user.id).toBe('user-1');
    expect(user.role).toBe(UserRole.Member);
    expect(user.workspaceId).toBe('ws-1');
  });

  it('applies the supplied identity and role overrides', () => {
    const user = buildUser({ id: 'target-user', role: UserRole.Blocked });

    expect(user.id).toBe('target-user');
    expect(user.role).toBe(UserRole.Blocked);
  });
});
