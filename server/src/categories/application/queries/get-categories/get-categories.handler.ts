import { Inject, Injectable } from '@nestjs/common';

import {
  CATEGORY_REPOSITORY,
  CategoryRepository,
} from '@categories/application/ports/category.repository';
import type { CategoryResponseDto } from '@categories/application/dto/category-response';
import { mapCategoryToResponseDto } from '@categories/application/mappers/map-category-to-response-dto';

@Injectable()
export class GetCategoriesHandler {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly repo: CategoryRepository,
  ) {}

  async execute(workspaceId: string): Promise<readonly CategoryResponseDto[]> {
    const categories = await this.repo.findByWorkspaceId(workspaceId);
    return categories.map(mapCategoryToResponseDto);
  }
}
