import type { UserPreferences } from '@auth/domain/user-preferences.vo';

export interface UpdatePreferencesCommand {
  readonly userId: string;
  readonly preferences: Partial<UserPreferences>;
}

export interface UpdatePreferencesResult {
  readonly preferences: UserPreferences;
}
