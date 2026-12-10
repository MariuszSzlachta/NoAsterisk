import type {
  BudgetDto,
  BudgetItemVM,
} from '#features/dashboard-widgets/model/types';

export const mapBudgetDtoToVm = (dto: BudgetDto): BudgetItemVM => ({
  label: dto.label,
  spent: dto.spent,
  limit: dto.limit,
  color: dto.color,
});
