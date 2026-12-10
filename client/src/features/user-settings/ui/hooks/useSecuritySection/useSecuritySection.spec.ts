import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { PasswordFormValues } from '#features/user-settings/model/types/password-form-values';
import { useSecuritySection } from '#features/user-settings/ui/hooks/useSecuritySection';

const mocks = vi.hoisted(() => ({
  mutateAsync: vi.fn<(body: PasswordFormValues) => Promise<boolean>>(),
}));

vi.mock('#features/user-settings/api/useChangePasswordMutation', () => ({
  useChangePasswordMutation: () => ({
    state: { isLoading: false, error: undefined },
    mutateAsync: mocks.mutateAsync,
  }),
}));

describe('useSecuritySection', () => {
  beforeEach(() => {
    mocks.mutateAsync.mockReset().mockResolvedValue(true);
  });

  it('does not submit an incomplete password form', async () => {
    const { result } = renderHook(() => useSecuritySection());

    await expect(result.current.handleSubmit()).resolves.toBe(false);
    expect(result.current.isValid).toBe(false);
    expect(mocks.mutateAsync).not.toHaveBeenCalled();
  });

  it('submits a valid form, toggles visibility and clears the form on success', async () => {
    const { result } = renderHook(() => useSecuritySection());

    act(() => {
      result.current.handleFieldChange('currentPassword', 'OldPass1!');
      result.current.handleFieldChange('newPassword', 'NewPass1!');
      result.current.handleFieldChange('confirmPassword', 'NewPass1!');
      result.current.handleToggleShowPasswords();
    });
    expect(result.current.showPasswords).toBe(true);
    expect(result.current.isValid).toBe(true);

    await act(async () => {
      await result.current.handleSubmit();
    });

    expect(mocks.mutateAsync).toHaveBeenCalledWith({
      currentPassword: 'OldPass1!',
      newPassword: 'NewPass1!',
    });
    expect(result.current.formValues).toEqual({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
  });
});
