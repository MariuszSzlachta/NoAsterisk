import { UserRole } from '@auth/domain/user-role.enum';
import type { ProfileResponseDto } from '@user-settings/application/mappers/profile-response.mapper/types';

export const PROFILE_ROLE_MAP: Record<UserRole, ProfileResponseDto['role']> = {
  [UserRole.Superuser]: 'Superuser',
  [UserRole.Member]: 'Member',
  [UserRole.Blocked]: 'Blocked',
};
