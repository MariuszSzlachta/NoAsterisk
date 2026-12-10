import { UserRole } from '@auth/domain/user-role.enum';
import type { AdminUserDto } from '@user-settings/application/queries/get-all-users.handler/types';

export const ADMIN_ROLE_MAP: Readonly<Record<UserRole, AdminUserDto['role']>> =
  {
    [UserRole.Superuser]: 'Superuser',
    [UserRole.Member]: 'Member',
    [UserRole.Blocked]: 'Blocked',
  };
