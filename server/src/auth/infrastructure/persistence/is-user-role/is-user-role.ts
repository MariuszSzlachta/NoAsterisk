import type { UserRole } from '@auth/domain/user-role.enum';
import { userRoleValues } from '@auth/infrastructure/persistence/user-role-values';

export const isUserRole = (value: string): value is UserRole =>
  userRoleValues.includes(value);
