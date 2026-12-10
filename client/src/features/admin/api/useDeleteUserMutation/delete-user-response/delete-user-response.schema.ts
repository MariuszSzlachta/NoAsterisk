import { z } from 'zod';

export const deleteUserResponseSchema = z.strictObject({
  id: z.string(),
  deleted: z.boolean(),
});
