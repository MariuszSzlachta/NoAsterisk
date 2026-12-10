import { z } from 'zod';

export const deleteInviteCodeResponseSchema = z.strictObject({
  id: z.string(),
  deleted: z.boolean(),
});
