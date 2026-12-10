import { MIN_PASSWORD_LENGTH } from '#features/auth/model/validate-login-form/constants/min-password-length';
import { MAX_PASSWORD_LENGTH } from '#features/auth/model/validate-register-form/constants/max-password-length';
import { PASSWORD_POLICY_PATTERNS } from '#features/auth/model/validate-register-form/validate-register-password/password-patterns';

/** Registration password policy (ADR-010 / OWASP ASVS 2.1): 8–128 chars, upper+lower+digit+special */
export const validateRegisterPassword = (
  password: string,
): string | undefined => {
  if (!password) {
    return 'auth.validation.passwordRequired';
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    return 'auth.validation.passwordMinLength';
  }

  if (password.length > MAX_PASSWORD_LENGTH) {
    return 'auth.validation.passwordMaxLength';
  }

  if (!PASSWORD_POLICY_PATTERNS.uppercase.test(password)) {
    return 'auth.validation.passwordUppercase';
  }

  if (!PASSWORD_POLICY_PATTERNS.lowercase.test(password)) {
    return 'auth.validation.passwordLowercase';
  }

  if (!PASSWORD_POLICY_PATTERNS.digit.test(password)) {
    return 'auth.validation.passwordDigit';
  }

  if (!PASSWORD_POLICY_PATTERNS.special.test(password)) {
    return 'auth.validation.passwordSpecial';
  }

  return undefined;
};
