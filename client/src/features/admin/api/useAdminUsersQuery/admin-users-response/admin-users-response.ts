import type { AdminUserDto } from '#features/admin/api/useAdminUsersQuery/admin-user-dto';

export interface AdminUsersResponse {
  readonly users: readonly AdminUserDto[];
  readonly total: number;
}
