import type { Transaction } from '@budget/domain';
import type { TransactionResponseDto } from '@transactions/application/dto/transaction-response';
import { TRANSACTION_TYPE_MAP } from '@transactions/application/mappers/transaction-type-map';

export class TransactionResponseMapper {
  static toDto(entity: Transaction): TransactionResponseDto {
    return {
      id: entity.id,
      accountId: entity.accountId,
      amount: entity.money.amount,
      currency: entity.money.currency,
      type: TRANSACTION_TYPE_MAP[entity.type],
      categoryIds: entity.categoryIds,
      description: entity.description,
      date: entity.date.toISOString(),
      createdAt: entity.createdAt.toISOString(),
      balance: entity.balance,
    };
  }
}
