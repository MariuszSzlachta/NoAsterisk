import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { Transaction } from '@budget/domain';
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
import type { CreateTransactionCommand } from '@transactions/application/commands/create-transaction.handler/types';

@Injectable()
export class CreateTransactionHandler {
  constructor(
    @Inject(TRANSACTION_REPOSITORY)
    private readonly repo: TransactionRepository,
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepo: CategoryRepository,
  ) {}

  async execute(
    command: CreateTransactionCommand,
  ): Promise<TransactionResponseDto> {
    if (command.categoryIds.length > 0) {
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

    const transaction = Transaction.create({
      workspaceId: command.workspaceId,
      accountId: command.accountId,
      amount: command.amount,
      currency: command.currency,
      type: transactionCommandTypeMap[command.type],
      categoryIds: command.categoryIds,
      description: command.description,
      date: command.date,
    });
    const saved = await this.repo.save(transaction);
    return TransactionResponseMapper.toDto(saved);
  }
}
