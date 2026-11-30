import { z } from 'zod';

import { demoTransactionSamples } from '#features/admin/model/demoTransactionSamples';

export const demoSeedSchema = z.object({
  year: z.number().int().min(1900).max(9999),
  month: z.number().int().min(1).max(12),
  count: z.number().int().min(1).max(demoTransactionSamples.length),
});
