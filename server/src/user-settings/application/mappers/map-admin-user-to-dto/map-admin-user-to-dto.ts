import { User } from '@auth/domain/user.entity';
import { ADMIN_ROLE_MAP } from '@user-settings/application/mappers/admin-role-map';
import type { AdminUserDto } from '@user-settings/application/queries/get-all-users.handler/types';

export const mapAdminUserToDto = (user: User): AdminUserDto => ({
  id: user.id,
  email: user.email,
  role: ADMIN_ROLE_MAP[user.role],
  workspaceId: user.workspaceId,
  createdAt: user.createdAt.toISOString(),
  displayName: user.displayName ?? null,
});
