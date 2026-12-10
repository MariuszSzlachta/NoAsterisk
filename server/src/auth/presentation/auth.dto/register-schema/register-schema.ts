import { z } from 'zod';

import { inviteCodePattern } from '@auth/presentation/auth.dto/invite-code-pattern';
import { strongPasswordSchema } from '@shared/presentation/password-policy';

export const registerSchema = z
  .object({
    email: z.email(),
    password: strongPasswordSchema,
    inviteCode: z.string().regex(inviteCodePattern).optional(),
    privacyPolicyVersion: z.string().max(64),
    termsVersion: z.string().max(64),
  })
  .strict();
