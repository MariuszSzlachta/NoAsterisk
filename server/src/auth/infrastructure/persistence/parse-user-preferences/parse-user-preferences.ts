import type { UserPreferences } from '@auth/domain/user-preferences.vo';
import type { JsonValue } from '@shared/types/json-value';
import { userPreferencesSchema } from '@auth/infrastructure/persistence/user-preferences-schema';

export const parseUserPreferences = (value: JsonValue): UserPreferences => {
  const result = userPreferencesSchema.safeParse(value);
  if (!result.success) {
    throw new Error('Corrupted DB data: invalid user preferences');
  }

  return result.data;
};
