import { z } from 'zod';

export const userPreferencesSchema = z.object({
  currency: z.enum(['PLN', 'EUR', 'USD', 'GBP']),
  dateFormat: z.enum(['DD.MM.YYYY', 'YYYY-MM-DD', 'MM/DD/YYYY']),
  language: z.enum(['pl', 'en']),
  theme: z.enum(['dark', 'light', 'system']),
  homePage: z.enum(['dashboard', 'transactions', 'import']),
});
