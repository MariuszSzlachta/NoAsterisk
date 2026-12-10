import { describe, expect, it, vi } from 'vitest';

import { useAnalyticsQuery } from '#features/analytics/api/useAnalyticsQuery/useAnalyticsQuery';
import type { computeKpi } from '#features/analytics/model/kpi-computation';
import type { computeMetricForBucket } from '#features/analytics/model/metric-computation';

const mocks = vi.hoisted(() => ({
  bucketMetric: vi.fn<typeof computeMetricForBucket>(() => 25),
  kpi: vi.fn<typeof computeKpi>((_, __, metric) => ({
    label: metric,
    value: '25 zł',
    valueTone: 'neutral',
    trend: 'neutral',
  })),
  transactions: [
    {
      id: 'in-range',
      date: '2026-09-15',
      description: 'Income',
      amount: 25,
      currency: 'PLN',
      contentHash: 'hash-in-range',
      batchId: 'batch-1',
      importedAt: '2026-09-15T00:00:00.000Z',
    },
    {
      id: 'out-of-range',
      date: '2026-08-31',
      description: 'Expense',
      amount: -10,
      currency: 'PLN',
      contentHash: 'hash-out-of-range',
      batchId: 'batch-1',
      importedAt: '2026-08-31T00:00:00.000Z',
    },
  ],
}));
vi.mock('#features/analytics/model/date-range', () => ({
  getDateRangeAsDate: () => ({
    from: new Date('2026-09-01T12:00:00Z'),
    to: new Date('2026-09-30T12:00:00Z'),
  }),
  toLocalDateStr: (date: Date) => date.toISOString().slice(0, 10),
}));
vi.mock('#features/analytics/model/buckets', () => ({
  getBuckets: () => [
    { label: 'September', from: '2026-09-01', to: '2026-09-30' },
  ],
}));
vi.mock('#features/analytics/model/metric-computation', () => ({
  computeMetricForBucket: mocks.bucketMetric,
}));
vi.mock('#features/analytics/model/kpi-computation', () => ({
  computeKpi: mocks.kpi,
}));

describe('useAnalyticsQuery', () => {
  it('builds loaded series and KPI data for every selected metric', () => {
    const result = useAnalyticsQuery(
      {
        metrics: ['expenses', 'income'],
        period: '1m',
        chartType: 'line',
        granularity: 'monthly',
      },
      mocks.transactions,
    );

    expect(result.status).toBe('loaded');
    if (result.status !== 'loaded') {
      throw new Error('Expected analytics data to load');
    }

    expect(result.data.series).toEqual([
      { id: 'expenses', data: [{ x: 'September', y: 25 }] },
      { id: 'income', data: [{ x: 'September', y: 25 }] },
    ]);
    expect(result.data.kpis).toHaveLength(2);
    expect(mocks.bucketMetric).toHaveBeenCalledWith(
      [mocks.transactions[0]],
      expect.any(Object),
      'expenses',
      mocks.transactions,
    );
  });
});
