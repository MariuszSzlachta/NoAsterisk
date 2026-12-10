import { getCategoryColor } from '#features/dashboard-widgets/model/transformers/get-category-color';
import type {
  RecentTransactionDto,
  RecentTransactionVM,
} from '#features/dashboard-widgets/model/types';

export const mapRecentTransactionDtoToVm = (
  dto: RecentTransactionDto,
): RecentTransactionVM => ({
  id: dto.id,
  merchant: dto.merchant,
  category: dto.category,
  categoryColor: getCategoryColor(dto.category),
  date: dto.date,
  amount: dto.amount,
  direction: dto.direction,
});
