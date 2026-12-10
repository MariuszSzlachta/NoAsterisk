import type { z } from 'zod';

import type { generateCodeSchema } from '@invite-codes/presentation/dto/generate-code.dto/generate-code-schema';

export type GenerateCodeDto = z.infer<typeof generateCodeSchema>;
