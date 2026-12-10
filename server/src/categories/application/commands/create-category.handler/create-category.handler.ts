import { Injectable, Inject } from '@nestjs/common';
import { Category } from '@budget/domain';
import {
  CATEGORY_REPOSITORY,
  CategoryRepository,
} from '@categories/application/ports/category.repository';
import type { CategoryResponseDto } from '@categories/application/dto/category-response';
import { mapCategoryToResponseDto } from '@categories/application/mappers/map-category-to-response-dto';
import type { CreateCategoryCommand } from '@categories/application/commands/create-category.handler/types';

@Injectable()
export class CreateCategoryHandler {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly repo: CategoryRepository,
  ) {}

  async execute(command: CreateCategoryCommand): Promise<CategoryResponseDto> {
    const category = Category.create({
      workspaceId: command.workspaceId,
      name: command.name,
    });
    const saved = await this.repo.save(category);
    return mapCategoryToResponseDto(saved);
  }
}
