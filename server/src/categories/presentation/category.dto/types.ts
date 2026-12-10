import type { z } from 'zod';

import type { createCategorySchema } from '@categories/presentation/category.dto/create-category-schema';
import type { updateCategorySchema } from '@categories/presentation/category.dto/update-category-schema';

export type CreateCategoryDto = z.infer<typeof createCategorySchema>;
export type UpdateCategoryDto = z.infer<typeof updateCategorySchema>;
