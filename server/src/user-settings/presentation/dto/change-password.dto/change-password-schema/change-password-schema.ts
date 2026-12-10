import { z } from 'zod';

import { strongPasswordSchema } from '@shared/presentation/password-policy';

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1),
    newPassword: strongPasswordSchema,
  })
  .strict();
