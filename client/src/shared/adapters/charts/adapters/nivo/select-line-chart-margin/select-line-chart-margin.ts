import { LINE_CHART_PRESENTATION } from '#shared/adapters/charts/adapters/nivo/line-chart-presentation';

export const selectLineChartMargin = (
  showLegend: boolean,
  mobileCompact: boolean,
): (typeof LINE_CHART_PRESENTATION.margins)[keyof typeof LINE_CHART_PRESENTATION.margins] => {
  if (showLegend) {
    if (mobileCompact) {
      return LINE_CHART_PRESENTATION.margins.compactWithLegend;
    }

    return LINE_CHART_PRESENTATION.margins.withLegend;
  }

  if (mobileCompact) {
    return LINE_CHART_PRESENTATION.margins.compactWithoutLegend;
  }

  return LINE_CHART_PRESENTATION.margins.regular;
};
