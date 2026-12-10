import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DEFAULT_PREFERENCES } from '#features/user-settings/store/usePreferencesStore/default-preferences';
import { usePreferencesStore } from '#features/user-settings/store/usePreferencesStore/usePreferencesStore';
import { usePreferencesSection } from '#features/user-settings/ui/hooks/usePreferencesSection';

const mocks = vi.hoisted(() => ({
  mutateAsync:
    vi.fn<(body: Partial<typeof DEFAULT_PREFERENCES>) => Promise<boolean>>(),
  changeLanguage: vi.fn<(language: string) => Promise<void>>(),
}));

vi.mock('#features/user-settings/api/useUpdatePreferencesMutation', () => ({
  useUpdatePreferencesMutation: () => ({
    mutateAsync: mocks.mutateAsync,
  }),
}));
vi.mock('i18next', () => ({
  default: { changeLanguage: mocks.changeLanguage },
}));

describe('usePreferencesSection', () => {
  beforeEach(() => {
    usePreferencesStore.setState(DEFAULT_PREFERENCES);
    mocks.mutateAsync.mockReset().mockResolvedValue(true);
    mocks.changeLanguage.mockReset().mockResolvedValue(undefined);
  });

  it('tracks draft changes and restores the saved preferences on cancel', () => {
    const { result } = renderHook(() => usePreferencesSection());

    act(() => {
      result.current.handleDraftChange('currency', 'EUR');
    });
    expect(result.current.draft.currency).toBe('EUR');
    expect(result.current.isDirty).toBe(true);

    act(() => {
      result.current.handleCancel();
    });
    expect(result.current.draft).toEqual(DEFAULT_PREFERENCES);
    expect(result.current.isDirty).toBe(false);
  });

  it('persists the draft and synchronizes the selected language', () => {
    const { result } = renderHook(() => usePreferencesSection());

    act(() => {
      result.current.handleDraftChange('language', 'en');
      result.current.handleDraftChange('theme', 'light');
      result.current.handleSave();
    });

    expect(usePreferencesStore.getState()).toMatchObject({
      language: 'en',
      theme: 'light',
    });
    expect(mocks.changeLanguage).toHaveBeenCalledWith('en');
    expect(mocks.mutateAsync).toHaveBeenCalledWith({
      ...DEFAULT_PREFERENCES,
      language: 'en',
      theme: 'light',
    });
  });
});
