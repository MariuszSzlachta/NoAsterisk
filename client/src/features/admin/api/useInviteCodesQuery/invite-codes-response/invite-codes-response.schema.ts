import { z } from 'zod';

export const inviteCodesResponseSchema = z.strictObject({
  codes: z.array(
    z.strictObject({
      id: z.string(),
      code: z.string(),
      status: z.enum(['Available', 'Used', 'Expired']),
      createdAt: z.string(),
      expiresAt: z.string().nullable(),
      usedBy: z.string().nullable(),
      usedAt: z.string().nullable(),
    }),
  ),
  total: z.number(),
});
