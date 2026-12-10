import { describe, expect, it } from 'vitest';

import { LINE_CHART_PRESENTATION } from '#shared/adapters/charts/adapters/nivo/line-chart-presentation';
import { selectLineChartMargin } from '#shared/adapters/charts/adapters/nivo/select-line-chart-margin';

describe('selectLineChartMargin', () => {
  it.each([
    [true, false, LINE_CHART_PRESENTATION.margins.withLegend],
    [true, true, LINE_CHART_PRESENTATION.margins.compactWithLegend],
    [false, false, LINE_CHART_PRESENTATION.margins.regular],
    [false, true, LINE_CHART_PRESENTATION.margins.compactWithoutLegend],
  ])(
    'selects the matching margin for showLegend=%s and mobileCompact=%s',
    (showLegend, mobileCompact, margin) => {
      expect(selectLineChartMargin(showLegend, mobileCompact)).toBe(margin);
    },
  );
});
