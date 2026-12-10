import type { PasswordFormValues } from '#features/user-settings/model/types/password-form-values';
import type { PasswordValidationRules } from '#features/user-settings/model/types/password-validation-rules';
import { MAX_PASSWORD_LENGTH } from '#features/user-settings/model/validate-password-form/constants/max-password-length';
import { MIN_PASSWORD_LENGTH } from '#features/user-settings/model/validate-password-form/constants/min-password-length';
import { PASSWORD_PATTERNS } from '#features/user-settings/model/validate-password-form/password';

export const validatePasswordForm = (
  values: PasswordFormValues,
): PasswordValidationRules => ({
  minLength: values.newPassword.length >= MIN_PASSWORD_LENGTH,
  maxLength: values.newPassword.length <= MAX_PASSWORD_LENGTH,
  hasUppercase: PASSWORD_PATTERNS.uppercase.test(values.newPassword),
  hasLowercase: PASSWORD_PATTERNS.lowercase.test(values.newPassword),
  hasDigit: PASSWORD_PATTERNS.digit.test(values.newPassword),
  hasSpecialChar: PASSWORD_PATTERNS.specialCharacter.test(values.newPassword),
  differentFromCurrent:
    values.newPassword.length > 0 &&
    values.newPassword !== values.currentPassword,
  confirmationMatch:
    values.confirmPassword.length > 0 &&
    values.confirmPassword === values.newPassword,
});
