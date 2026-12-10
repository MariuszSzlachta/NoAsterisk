import { act } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { DEFAULT_PREFERENCES } from '#features/user-settings/store/usePreferencesStore/default-preferences';
import { usePreferencesStore } from '#features/user-settings/store/usePreferencesStore/usePreferencesStore';

beforeEach(() => {
  usePreferencesStore.setState(DEFAULT_PREFERENCES);
});

describe('usePreferencesStore', () => {
  it('starts with the default preferences', () => {
    expect(usePreferencesStore.getState()).toMatchObject(DEFAULT_PREFERENCES);
  });

  it('hydrates provided values and preserves omitted preferences', () => {
    act(() => {
      usePreferencesStore
        .getState()
        .hydrate({ currency: 'EUR', theme: 'light' });
    });

    expect(usePreferencesStore.getState()).toMatchObject({
      ...DEFAULT_PREFERENCES,
      currency: 'EUR',
      theme: 'light',
    });
  });

  it('updates individual preferences', () => {
    act(() => {
      usePreferencesStore.getState().setHomePage('budgets');
    });

    expect(usePreferencesStore.getState().homePage).toBe('budgets');
  });
});
