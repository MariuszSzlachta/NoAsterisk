import { z } from 'zod';

export const issueServerShareSchema = z
  .object({
    deviceId: z.string().min(1).max(128),
  })
  .strict();
