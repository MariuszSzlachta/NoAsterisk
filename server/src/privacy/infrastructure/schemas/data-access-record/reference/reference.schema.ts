import { z } from 'zod';

export const referenceSchema = z.string().min(1);
