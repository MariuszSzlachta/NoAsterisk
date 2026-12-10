import { describe, expect, it } from 'vitest';

import type { PasswordFormValues } from '#features/user-settings/model/types/password-form-values';
import { validatePasswordForm } from '#features/user-settings/model/validate-password-form';

const completePassword: PasswordFormValues = {
  currentPassword: 'Old password 1!',
  newPassword: 'StrongPass1!',
  confirmPassword: 'StrongPass1!',
};

describe('validatePasswordForm', () => {
  it('accepts a password that satisfies every rule', () => {
    expect(validatePasswordForm(completePassword)).toEqual({
      minLength: true,
      maxLength: true,
      hasUppercase: true,
      hasLowercase: true,
      hasDigit: true,
      hasSpecialChar: true,
      differentFromCurrent: true,
      confirmationMatch: true,
    });
  });

  it('reports unmet character, length and confirmation rules', () => {
    expect(
      validatePasswordForm({
        currentPassword: 'same',
        newPassword: 'short',
        confirmPassword: 'different',
      }),
    ).toEqual({
      minLength: false,
      maxLength: true,
      hasUppercase: false,
      hasLowercase: true,
      hasDigit: false,
      hasSpecialChar: false,
      differentFromCurrent: true,
      confirmationMatch: false,
    });
  });

  it('requires a new password to differ from the current password', () => {
    expect(
      validatePasswordForm({
        ...completePassword,
        newPassword: completePassword.currentPassword,
        confirmPassword: completePassword.currentPassword,
      }).differentFromCurrent,
    ).toBe(false);
  });
});
