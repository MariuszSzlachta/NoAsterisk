import { MONTH_KEYS } from '#features/analytics/model/buckets/month-keys';
import type { Bucket } from '#features/analytics/model/buckets/types';
import { toLocalDateStr } from '#features/analytics/model/date-range';

export const buildMonthlyBuckets = (
  from: Date,
  to: Date,
): readonly Bucket[] => {
  const monthCount =
    (to.getFullYear() - from.getFullYear()) * 12 +
    to.getMonth() -
    from.getMonth() +
    1;

  return Array.from({ length: Math.max(0, monthCount) }, (_, index) => {
    const cursor = new Date(from.getFullYear(), from.getMonth() + index, 1);
    const start = toLocalDateStr(cursor);
    const monthEnd = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
    const end = toLocalDateStr(monthEnd);
    const monthKey = MONTH_KEYS[cursor.getMonth()];
    if (monthKey === undefined) {
      throw new RangeError('Unexpected month index while building buckets');
    }

    const label = `${monthKey}:${String(cursor.getFullYear() % 100)}`;
    return { label, start, end };
  });
};
