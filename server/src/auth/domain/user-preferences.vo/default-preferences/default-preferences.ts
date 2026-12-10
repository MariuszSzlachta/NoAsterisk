import type { UserPreferences } from '@auth/domain/user-preferences.vo/types';

export const DEFAULT_PREFERENCES: UserPreferences = {
  currency: 'PLN',
  dateFormat: 'DD.MM.YYYY',
  language: 'pl',
  theme: 'dark',
  homePage: 'dashboard',
};
