import type { UserRole } from '@auth/domain/user-role.enum';

export interface BuildUserOverrides {
  readonly id?: string;
  readonly role?: UserRole;
}
