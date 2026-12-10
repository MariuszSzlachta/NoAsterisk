import { DEFAULT_PREFERENCES } from '@auth/domain/user-preferences.vo';

describe('DEFAULT_PREFERENCES', () => {
  it('provides the established defaults for every preference', () => {
    expect(DEFAULT_PREFERENCES).toEqual({
      currency: 'PLN',
      dateFormat: 'DD.MM.YYYY',
      language: 'pl',
      theme: 'dark',
      homePage: 'dashboard',
    });
  });
});
