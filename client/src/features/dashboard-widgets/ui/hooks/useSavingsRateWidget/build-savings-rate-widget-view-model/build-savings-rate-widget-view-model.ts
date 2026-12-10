import type { SavingsRateDto } from '#features/dashboard-widgets/api/useSavingsRateQuery';
import { getRateColor } from '#features/dashboard-widgets/model/transformers';
import { SAVINGS_RATE_RING_CONFIG } from '#features/dashboard-widgets/ui/constants/savings-rate-ring';
import type { SavingsRateVM } from '#features/dashboard-widgets/ui/hooks/useSavingsRateWidget/types';

export const buildSavingsRateWidgetViewModel = (
  data: SavingsRateDto,
): SavingsRateVM => ({
  rate: data.rate,
  savedAmount: data.savedAmount,
  income: data.income,
  color: getRateColor(data.rate),
  strokeOffset: SAVINGS_RATE_RING_CONFIG.circumference * (1 - data.rate / 100),
});
