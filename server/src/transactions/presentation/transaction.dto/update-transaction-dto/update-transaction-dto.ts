import { z } from 'zod';

export const updateTransactionDtoSchema = z
  .object({
    amount: z.number().positive().optional(),
    currency: z.string().min(3).max(3).optional(),
    type: z.enum(['income', 'expense', 'adjustment']).optional(),
    categoryIds: z.array(z.uuid()).max(10).optional(),
    description: z.string().min(1).max(1000).optional(),
    date: z.coerce.date().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });
