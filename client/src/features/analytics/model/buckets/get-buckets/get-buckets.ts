import { buildDailyBuckets } from '#features/analytics/model/buckets/build-daily-buckets';
import { buildMonthlyBuckets } from '#features/analytics/model/buckets/build-monthly-buckets';
import { buildWeeklyBuckets } from '#features/analytics/model/buckets/build-weekly-buckets';
import type { Bucket } from '#features/analytics/model/buckets/types';
import type { Granularity } from '#features/analytics/model/types';

export const getBuckets = (
  from: Date,
  to: Date,
  granularity: Granularity,
): readonly Bucket[] => {
  switch (granularity) {
    case 'monthly':
      return buildMonthlyBuckets(from, to);
    case 'weekly':
      return buildWeeklyBuckets(from, to);
    case 'daily':
      return buildDailyBuckets(from, to);
  }
};
