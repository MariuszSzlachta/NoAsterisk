import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useSecuritySection } from '#features/user-settings/ui/hooks/useSecuritySection';
import type { UseSecuritySectionResult } from '#features/user-settings/ui/hooks/useSecuritySection/use-security-section-result';
import { SecuritySection } from '#features/user-settings/ui/SecuritySection/SecuritySection';

const mocks = vi.hoisted(() => ({
  handleFieldChange: vi.fn<(field: string, value: string) => void>(),
  handleToggleShowPasswords: vi.fn<() => void>(),
  handleSubmit: vi.fn<() => Promise<boolean>>().mockResolvedValue(true),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('#features/user-settings/ui/hooks/useSecuritySection', () => ({
  useSecuritySection: vi.fn<() => UseSecuritySectionResult>(),
}));

describe('SecuritySection', () => {
  it('forwards password edits and toggles password visibility', () => {
    vi.mocked(useSecuritySection).mockReturnValue({
      formValues: {
        currentPassword: 'OldPass1!',
        newPassword: 'NewPass1!',
        confirmPassword: 'NewPass1!',
      },
      showPasswords: false,
      validationRules: {
        minLength: true,
        maxLength: true,
        hasUppercase: true,
        hasLowercase: true,
        hasDigit: true,
        hasSpecialChar: true,
        differentFromCurrent: true,
        confirmationMatch: true,
      },
      isValid: true,
      isLoading: false,
      error: undefined,
      handleFieldChange: mocks.handleFieldChange,
      handleToggleShowPasswords: mocks.handleToggleShowPasswords,
      handleSubmit: mocks.handleSubmit,
    });

    render(<SecuritySection />);

    fireEvent.change(screen.getByLabelText('settings.security.newPassword'), {
      target: { value: 'UpdatedPass1!' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'settings.security.showPasswords' }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'settings.security.submit' }),
    );

    expect(mocks.handleFieldChange).toHaveBeenCalledWith(
      'newPassword',
      'UpdatedPass1!',
    );
    expect(mocks.handleToggleShowPasswords).toHaveBeenCalledOnce();
    expect(mocks.handleSubmit).toHaveBeenCalledOnce();
  });
});
