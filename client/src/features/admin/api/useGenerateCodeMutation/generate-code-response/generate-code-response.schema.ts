import { z } from 'zod';

export const generateCodeResponseSchema = z
  .strictObject({
    id: z.string(),
    code: z.string(),
    expiresAt: z.string().optional(),
  })
  .transform(({ id, code, expiresAt }) => ({ id, code, expiresAt }));
