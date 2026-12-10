import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {
  CATEGORY_REPOSITORY,
  CategoryRepository,
} from '@categories/application/ports/category.repository';
import type { CategoryResponseDto } from '@categories/application/dto/category-response';
import { mapCategoryToResponseDto } from '@categories/application/mappers/map-category-to-response-dto';
import type { UpdateCategoryCommand } from '@categories/application/commands/update-category.handler/types';

@Injectable()
export class UpdateCategoryHandler {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly repo: CategoryRepository,
  ) {}

  async execute(command: UpdateCategoryCommand): Promise<CategoryResponseDto> {
    const existing = await this.repo.findById(command.id);
    if (!existing || existing.workspaceId !== command.workspaceId) {
      throw new NotFoundException(`Category ${command.id} not found`);
    }

    const updated = existing.rename(command.name);
    const saved = await this.repo.save(updated);
    return mapCategoryToResponseDto(saved);
  }
}
