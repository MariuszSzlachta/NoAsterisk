import { z } from 'zod';

export const dictionaryApiResponseSchema = z
  .object({
    firstNames: z.array(z.string()).readonly(),
    surnames: z.array(z.string()).readonly(),
    merchants: z.array(z.string()).readonly(),
    cities: z.array(z.string()).readonly(),
    phrases: z.array(z.string()).readonly(),
  })
  .readonly();
