import { isMetricType } from '#features/analytics/model/getSeriesColors/is-metric-type';
import { METRIC_COLORS } from '#features/analytics/model/getSeriesColors/metric-colors';

export const getSeriesColors = (
  seriesIds: readonly string[],
): readonly string[] =>
  seriesIds.map((id) =>
    isMetricType(id) ? METRIC_COLORS[id] : 'var(--primary)',
  );
