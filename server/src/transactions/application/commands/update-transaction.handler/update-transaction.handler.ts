import {
  Injectable,
  Inject,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import {
  TRANSACTION_REPOSITORY,
  TransactionRepository,
} from '@transactions/application/ports/transaction.repository';
import {
  CATEGORY_REPOSITORY,
  CategoryRepository,
} from '@categories/application/ports/category.repository';
import { TransactionResponseDto } from '@transactions/application/dto/transaction-response';
import { TransactionResponseMapper } from '@transactions/application/mappers/transaction-response.mapper';
import { transactionCommandTypeMap } from '@transactions/application/commands/transaction-command-type-map';
import type { UpdateTransactionCommand } from '@transactions/application/commands/update-transaction.handler/types';

@Injectable()
export class UpdateTransactionHandler {
  constructor(
    @Inject(TRANSACTION_REPOSITORY)
    private readonly repo: TransactionRepository,
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepo: CategoryRepository,
  ) {}

  async execute(
    command: UpdateTransactionCommand,
  ): Promise<TransactionResponseDto> {
    const existing = await this.repo.findById(command.id);
    if (!existing || existing.workspaceId !== command.workspaceId) {
      throw new NotFoundException(`Transaction ${command.id} not found`);
    }

    if (command.categoryIds && command.categoryIds.length > 0) {
      const found = await this.categoryRepo.findByIds(command.categoryIds);
      if (found.length !== command.categoryIds.length) {
        throw new BadRequestException('One or more category IDs are invalid');
      }

      const allOwnedByWorkspace = found.every(
        (c) => c.workspaceId === command.workspaceId,
      );
      if (!allOwnedByWorkspace) {
        throw new BadRequestException('One or more category IDs are invalid');
      }
    }

    const updated = existing.update({
      amount: command.amount,
      currency: command.currency,
      type: command.type ? transactionCommandTypeMap[command.type] : undefined,
      categoryIds: command.categoryIds,
      description: command.description,
      date: command.date,
    });

    const saved = await this.repo.save(updated);
    return TransactionResponseMapper.toDto(saved);
  }
}
