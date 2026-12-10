import { z } from 'zod';

export const timeSchema = z.iso.datetime();
