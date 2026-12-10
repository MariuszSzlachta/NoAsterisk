import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Post,
  Put,
} from '@nestjs/common';

import { CreateCategoryHandler } from '@categories/application/commands/create-category.handler';
import { DeleteCategoryHandler } from '@categories/application/commands/delete-category.handler';
import { UpdateCategoryHandler } from '@categories/application/commands/update-category.handler';
import { GetCategoriesHandler } from '@categories/application/queries/get-categories';
import type { CategoryResponseDto } from '@categories/application/dto/category-response';
import {
  createCategorySchema,
  updateCategorySchema,
  type CreateCategoryDto,
  type UpdateCategoryDto,
} from '@categories/presentation/category.dto';
import { UuidParam } from '@shared/presentation/common.dto';
import { ZodValidationPipe } from '@shared/presentation/zod-validation.pipe';
import {
  CurrentUser,
  type CurrentUserPayload,
} from '@auth/presentation/decorators/current-user.decorator';

@Controller('categories')
export class CategoriesController {
  constructor(
    @Inject(CreateCategoryHandler)
    private readonly createHandler: Pick<CreateCategoryHandler, 'execute'>,
    @Inject(UpdateCategoryHandler)
    private readonly updateHandler: Pick<UpdateCategoryHandler, 'execute'>,
    @Inject(DeleteCategoryHandler)
    private readonly deleteHandler: Pick<DeleteCategoryHandler, 'execute'>,
    @Inject(GetCategoriesHandler)
    private readonly getHandler: Pick<GetCategoriesHandler, 'execute'>,
  ) {}

  @Post()
  async create(
    @CurrentUser() user: CurrentUserPayload,
    @Body(new ZodValidationPipe(createCategorySchema)) dto: CreateCategoryDto,
  ): Promise<CategoryResponseDto> {
    return this.createHandler.execute({
      workspaceId: user.workspaceId,
      name: dto.name,
    });
  }

  @Get()
  async findAll(
    @CurrentUser() user: CurrentUserPayload,
  ): Promise<readonly CategoryResponseDto[]> {
    return this.getHandler.execute(user.workspaceId);
  }

  @Put(':id')
  async update(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', new ZodValidationPipe(UuidParam)) id: string,
    @Body(new ZodValidationPipe(updateCategorySchema)) dto: UpdateCategoryDto,
  ): Promise<CategoryResponseDto> {
    return this.updateHandler.execute({
      id,
      workspaceId: user.workspaceId,
      ...dto,
    });
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', new ZodValidationPipe(UuidParam)) id: string,
  ): Promise<void> {
    return this.deleteHandler.execute({ id, workspaceId: user.workspaceId });
  }
}
