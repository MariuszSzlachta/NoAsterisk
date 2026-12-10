import type { z } from 'zod';

import type { loginSchema } from '@auth/presentation/auth.dto/login-schema';
import type { refreshSchema } from '@auth/presentation/auth.dto/refresh-schema';
import type { registerSchema } from '@auth/presentation/auth.dto/register-schema';

export type RegisterDto = z.infer<typeof registerSchema>;
export type LoginDto = z.infer<typeof loginSchema>;
export type RefreshDto = z.infer<typeof refreshSchema>;
