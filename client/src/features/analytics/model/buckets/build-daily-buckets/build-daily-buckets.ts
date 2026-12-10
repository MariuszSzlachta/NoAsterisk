import { MILLISECONDS_PER_DAY } from '#features/analytics/model/buckets/milliseconds-per-day';
import type { Bucket } from '#features/analytics/model/buckets/types';
import { toLocalDateStr } from '#features/analytics/model/date-range';

export const buildDailyBuckets = (from: Date, to: Date): readonly Bucket[] => {
  const dayCount =
    Math.floor((to.getTime() - from.getTime()) / MILLISECONDS_PER_DAY) + 1;

  return Array.from({ length: Math.max(0, dayCount) }, (_, index) => {
    const cursor = new Date(from.getTime() + index * MILLISECONDS_PER_DAY);
    const dateString = toLocalDateStr(cursor);
    const label = `${String(cursor.getDate())}.${String(cursor.getMonth() + 1).padStart(2, '0')}`;
    return { label, start: dateString, end: dateString };
  });
};
