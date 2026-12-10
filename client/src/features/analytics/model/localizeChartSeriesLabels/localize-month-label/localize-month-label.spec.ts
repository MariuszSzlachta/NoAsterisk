import { describe, expect, it } from 'vitest';

import { localizeMonthLabel } from '#features/analytics/model/localizeChartSeriesLabels/localize-month-label';

describe('localizeMonthLabel', () => {
  const translate = (key: string): string => `pl:${key}`;

  it('localizes a month key and keeps its year suffix', () => {
    expect(localizeMonthLabel('months.jan:26', translate)).toBe(
      'pl:months.jan:26',
    );
  });

  it('localizes a month key without a year suffix', () => {
    expect(localizeMonthLabel('months.jan', translate)).toBe('pl:months.jan');
  });

  it('returns non-month labels without translation', () => {
    expect(localizeMonthLabel(7, translate)).toBe(7);
    expect(localizeMonthLabel('custom-series', translate)).toBe(
      'custom-series',
    );
  });
});
