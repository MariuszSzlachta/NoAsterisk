import { MILLISECONDS_PER_DAY } from '#features/analytics/model/buckets/milliseconds-per-day';
import type { Bucket } from '#features/analytics/model/buckets/types';
import { toLocalDateStr } from '#features/analytics/model/date-range';

export const buildWeeklyBuckets = (from: Date, to: Date): readonly Bucket[] => {
  const weekCount =
    Math.floor((to.getTime() - from.getTime()) / (7 * MILLISECONDS_PER_DAY)) +
    1;

  return Array.from({ length: Math.max(0, weekCount) }, (_, index) => {
    const cursor = new Date(from.getTime() + index * 7 * MILLISECONDS_PER_DAY);
    const start = toLocalDateStr(cursor);
    const weekEnd = new Date(cursor.getTime() + 6 * MILLISECONDS_PER_DAY);
    const end = weekEnd > to ? toLocalDateStr(to) : toLocalDateStr(weekEnd);
    const label = `${String(cursor.getDate())}.${String(cursor.getMonth() + 1).padStart(2, '0')}`;
    return { label, start, end };
  });
};
