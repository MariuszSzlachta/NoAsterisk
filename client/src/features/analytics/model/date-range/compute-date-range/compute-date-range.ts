import type { DateRangeDate } from '#features/analytics/model/date-range/types';
import type { Period } from '#features/analytics/model/types';

export const computeDateRange = (period: Period): DateRangeDate => {
  const now = new Date();
  const to = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (period === 'ytd') {
    return { from: new Date(now.getFullYear(), 0, 1), to };
  }

  const periodDays: Readonly<Record<Exclude<Period, 'ytd'>, number>> = {
    '1m': 30,
    '3m': 90,
    '6m': 180,
    '1y': 365,
  };
  const days = periodDays[period];

  return {
    from: new Date(to.getFullYear(), to.getMonth(), to.getDate() - days),
    to,
  };
};
