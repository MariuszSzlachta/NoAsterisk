import { UserRole } from '@auth/domain/user-role.enum';

export const userRoleValues: readonly string[] = Object.freeze(
  Object.values(UserRole),
);
