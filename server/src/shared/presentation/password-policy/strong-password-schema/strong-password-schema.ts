import { z } from 'zod';

import { PASSWORD_POLICY_PATTERNS } from '@shared/presentation/password-policy/password-policy-patterns';

/**
 * Password strength: min 8 chars, max 128,
 * must contain: uppercase, lowercase, digit, special character.
 * Aligns with OWASP ASVS 2.1.7 password complexity requirements.
 */
export const strongPasswordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must not exceed 128 characters')
  .regex(
    PASSWORD_POLICY_PATTERNS.uppercase,
    'Password must contain at least one uppercase letter',
  )
  .regex(
    PASSWORD_POLICY_PATTERNS.lowercase,
    'Password must contain at least one lowercase letter',
  )
  .regex(
    PASSWORD_POLICY_PATTERNS.digit,
    'Password must contain at least one digit',
  )
  .regex(
    PASSWORD_POLICY_PATTERNS.special,
    'Password must contain at least one special character',
  );
