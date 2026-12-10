import { computeDateRange } from '#features/analytics/model/date-range/compute-date-range';
import { toLocalDateStr } from '#features/analytics/model/date-range/to-local-date-string';
import type { DateRangeStr } from '#features/analytics/model/date-range/types';
import type { Period } from '#features/analytics/model/types';

export const getDateRange = (period: Period): DateRangeStr => {
  const { from, to } = computeDateRange(period);
  return { from: toLocalDateStr(from), to: toLocalDateStr(to) };
};
