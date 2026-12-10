import { z } from 'zod';

export const transactionQueryDtoSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['date', 'amount', 'type', 'createdAt']).default('date'),
  sortDir: z.enum(['asc', 'desc']).default('desc'),
  type: z.enum(['income', 'expense', 'adjustment']).optional(),
  categoryIds: z
    .union([z.uuid(), z.array(z.uuid()).max(10)])
    .transform((val) => (Array.isArray(val) ? val : [val]))
    .optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
  amountMin: z.coerce.number().optional(),
  amountMax: z.coerce.number().optional(),
  description: z.string().max(255).optional(),
});
