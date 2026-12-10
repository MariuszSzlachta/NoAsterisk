import { describe, expect, it } from 'vitest';

import { INVERTED_COLOR_KPI_IDS } from '#features/dashboard-widgets/ui/constants/kpi-config/inverted-color-kpi-ids';

describe('INVERTED_COLOR_KPI_IDS', () => {
  it('inverts the expense value color without inverting other KPI values', () => {
    expect(INVERTED_COLOR_KPI_IDS.has('expenses')).toBe(true);
    expect(INVERTED_COLOR_KPI_IDS.has('balance')).toBe(false);
    expect(INVERTED_COLOR_KPI_IDS.has('income')).toBe(false);
    expect(INVERTED_COLOR_KPI_IDS.has('savings')).toBe(false);
  });
});
