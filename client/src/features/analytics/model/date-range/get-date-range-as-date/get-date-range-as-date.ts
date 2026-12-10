import { computeDateRange } from '#features/analytics/model/date-range/compute-date-range';
import type { DateRangeDate } from '#features/analytics/model/date-range/types';
import type { Period } from '#features/analytics/model/types';

export const getDateRangeAsDate = (period: Period): DateRangeDate =>
  computeDateRange(period);
