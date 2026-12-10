import { beforeEach, describe, expect, it } from 'vitest';

import { getPersistedLanguage } from '#shared/i18n/get-persisted-language';

describe('getPersistedLanguage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('defaults to Polish when no preference is stored', () => {
    expect(getPersistedLanguage()).toBe('pl');
  });

  it('returns a stored language preference', () => {
    localStorage.setItem(
      'budget-preferences',
      JSON.stringify({ state: { language: 'en' } }),
    );

    expect(getPersistedLanguage()).toBe('en');
  });

  it('defaults to Polish when stored preferences are invalid', () => {
    localStorage.setItem('budget-preferences', '{');

    expect(getPersistedLanguage()).toBe('pl');
  });
});
