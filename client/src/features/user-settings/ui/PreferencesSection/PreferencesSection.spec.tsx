import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { PreferencesValues } from '#features/user-settings/model/types/preferences-values';
import { usePreferencesSection } from '#features/user-settings/ui/hooks/usePreferencesSection';
import type { UsePreferencesSectionResult } from '#features/user-settings/ui/hooks/usePreferencesSection/use-preferences-section-result';
import { PreferencesSection } from '#features/user-settings/ui/PreferencesSection/PreferencesSection';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#features/user-settings/ui/hooks/usePreferencesSection', () => ({
  usePreferencesSection: vi.fn<() => UsePreferencesSectionResult>(),
}));

describe('PreferencesSection', () => {
  it('shows unsaved changes and exposes save and cancel actions', () => {
    const handleSave = vi.fn<() => void>();
    const handleCancel = vi.fn<() => void>();
    vi.mocked(usePreferencesSection).mockReturnValue({
      preferences: {
        currency: 'PLN',
        dateFormat: 'yyyy-MM-dd',
        language: 'pl',
        theme: 'system',
        homePage: '/dashboard',
      },
      draft: {
        currency: 'EUR',
        dateFormat: 'yyyy-MM-dd',
        language: 'pl',
        theme: 'system',
        homePage: '/dashboard',
      },
      isDirty: true,
      handleDraftChange:
        vi.fn<(field: keyof PreferencesValues, value: string) => void>(),
      handleSave,
      handleCancel,
    });

    render(<PreferencesSection />);

    expect(
      screen.getByText('settings.preferences.unsavedChanges'),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: 'settings.preferences.cancel' }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'settings.preferences.save' }),
    );

    expect(handleCancel).toHaveBeenCalledOnce();
    expect(handleSave).toHaveBeenCalledOnce();
  });
});
