import type { z } from 'zod';

import type { changePasswordSchema } from '@user-settings/presentation/dto/change-password.dto/change-password-schema';

export type ChangePasswordDto = z.infer<typeof changePasswordSchema>;
