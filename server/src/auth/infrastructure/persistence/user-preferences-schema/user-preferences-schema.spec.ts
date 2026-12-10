import { userPreferencesSchema } from '@auth/infrastructure/persistence/user-preferences-schema';

describe('userPreferencesSchema', () => {
  it('accepts the persisted preferences contract', () => {
    expect(
      userPreferencesSchema.safeParse({
        currency: 'PLN',
        dateFormat: 'DD.MM.YYYY',
        language: 'pl',
        theme: 'dark',
        homePage: 'dashboard',
      }).success,
    ).toBe(true);
  });

  it('rejects values outside the persisted preferences contract', () => {
    expect(
      userPreferencesSchema.safeParse({
        currency: 'BTC',
        dateFormat: 'DD.MM.YYYY',
        language: 'pl',
        theme: 'dark',
        homePage: 'dashboard',
      }).success,
    ).toBe(false);
  });
});
