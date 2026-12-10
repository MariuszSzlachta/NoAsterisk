import { Inject, Injectable } from '@nestjs/common';
import {
  TRANSACTION_REPOSITORY,
  TransactionRepository,
} from '@transactions/application/ports/transaction.repository';
import { TransactionResponseDto } from '@transactions/application/dto/transaction-response';
import { TransactionResponseMapper } from '@transactions/application/mappers/transaction-response.mapper';
import { PagedResult } from '@shared/application/types/paged-query.types';
import type { GetTransactionsPagedQuery } from '@transactions/application/queries/get-transactions-paged.handler/types';

@Injectable()
export class GetTransactionsPagedHandler {
  constructor(
    @Inject(TRANSACTION_REPOSITORY)
    private readonly repo: TransactionRepository,
  ) {}

  async execute(
    query: GetTransactionsPagedQuery,
  ): Promise<PagedResult<TransactionResponseDto>> {
    const result = await this.repo.findPaged(query.workspaceId, query.paged);
    return {
      data: result.data.map(TransactionResponseMapper.toDto),
      meta: result.meta,
    };
  }
}
