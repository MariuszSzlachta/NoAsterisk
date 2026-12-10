import type { User } from '@auth/domain/user.entity';
import { PROFILE_ROLE_MAP } from '@user-settings/application/mappers/profile-role-map';
import type { ProfileResponseDto } from '@user-settings/application/mappers/profile-response.mapper/types';

export class ProfileResponseMapper {
  static toDto(user: User): ProfileResponseDto {
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: PROFILE_ROLE_MAP[user.role],
      workspaceId: user.workspaceId,
      createdAt: user.createdAt.toISOString(),
      preferences: user.preferences,
    };
  }
}
