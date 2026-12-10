import type { UserPreferences } from '@auth/domain/user-preferences.vo';

export interface ProfileResponseDto {
  readonly id: string;
  readonly email: string;
  readonly displayName: string | undefined;
  readonly role: 'Superuser' | 'Member' | 'Blocked';
  readonly workspaceId: string;
  readonly createdAt: string;
  readonly preferences: UserPreferences;
}
