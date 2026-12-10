import { z } from 'zod';

export const adminUsersResponseSchema = z.strictObject({
  users: z.array(
    z.strictObject({
      id: z.string(),
      email: z.string(),
      role: z.enum(['Superuser', 'Member', 'Blocked']),
      createdAt: z.string(),
      hasVault: z.boolean(),
    }),
  ),
  total: z.number(),
});
