import { User } from '@auth/domain/user.entity';
import { UserRole } from '@auth/domain/user-role.enum';
import { mapAdminUserToDto } from '@user-settings/application/mappers/map-admin-user-to-dto';

describe('mapAdminUserToDto', () => {
  it.each([
    [UserRole.Superuser, 'Superuser'],
    [UserRole.Member, 'Member'],
    [UserRole.Blocked, 'Blocked'],
  ] satisfies readonly (readonly [UserRole, string])[])(
    'maps %s role to its admin wire value',
    (role, expectedRole) => {
      const user = new User(
        'user-1',
        'member@example.com',
        'synthetic-hash',
        role,
        'workspace-1',
        new Date('2026-01-15T10:00:00Z'),
        undefined,
      );

      expect(mapAdminUserToDto(user)).toEqual({
        id: 'user-1',
        email: 'member@example.com',
        role: expectedRole,
        workspaceId: 'workspace-1',
        createdAt: '2026-01-15T10:00:00.000Z',
        displayName: null,
      });
    },
  );
});
