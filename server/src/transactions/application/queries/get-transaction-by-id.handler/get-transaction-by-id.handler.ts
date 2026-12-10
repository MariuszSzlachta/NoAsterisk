import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  TRANSACTION_REPOSITORY,
  TransactionRepository,
} from '@transactions/application/ports/transaction.repository';
import { TransactionResponseDto } from '@transactions/application/dto/transaction-response';
import { TransactionResponseMapper } from '@transactions/application/mappers/transaction-response.mapper';
import type { GetTransactionByIdQuery } from '@transactions/application/queries/get-transaction-by-id.handler/types';

@Injectable()
export class GetTransactionByIdHandler {
  constructor(
    @Inject(TRANSACTION_REPOSITORY)
    private readonly repo: TransactionRepository,
  ) {}

  async execute(
    query: GetTransactionByIdQuery,
  ): Promise<TransactionResponseDto> {
    const transaction = await this.repo.findById(query.id);
    if (!transaction || transaction.workspaceId !== query.workspaceId) {
      throw new NotFoundException(`Transaction ${query.id} not found`);
    }

    return TransactionResponseMapper.toDto(transaction);
  }
}
