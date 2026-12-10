import { z } from 'zod';

export const blockUserResponseSchema = z.strictObject({
  id: z.string(),
  blocked: z.boolean(),
});
