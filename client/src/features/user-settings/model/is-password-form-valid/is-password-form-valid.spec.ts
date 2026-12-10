import { describe, expect, it } from 'vitest';

import { isPasswordFormValid } from '#features/user-settings/model/is-password-form-valid';
import type { PasswordValidationRules } from '#features/user-settings/model/types/password-validation-rules';

const VALID_RULES: PasswordValidationRules = {
  minLength: true,
  maxLength: true,
  hasUppercase: true,
  hasLowercase: true,
  hasDigit: true,
  hasSpecialChar: true,
  differentFromCurrent: true,
  confirmationMatch: true,
};

describe('isPasswordFormValid', () => {
  it('requires every password validation rule to pass', () => {
    expect(isPasswordFormValid(VALID_RULES)).toBe(true);
    expect(
      isPasswordFormValid({ ...VALID_RULES, confirmationMatch: false }),
    ).toBe(false);
  });
});
