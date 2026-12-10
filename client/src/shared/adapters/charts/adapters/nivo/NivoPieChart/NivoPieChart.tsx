import { useMemo } from 'react';
import { ResponsivePie, type PieLayer } from '@nivo/pie';

import { cloneChartColors } from '#shared/adapters/charts/adapters/nivo/clone-chart-colors';
import { createPieCenterLayer } from '#shared/adapters/charts/adapters/nivo/create-pie-center-layer';
import { mapChartDataToNivoPie } from '#shared/adapters/charts/adapters/nivo/map-chart-data-to-nivo-pie';
import type { NivoPieDataPoint } from '#shared/adapters/charts/adapters/nivo/map-chart-data-to-nivo-pie/types';
import { DEFAULT_CHART_HEIGHT } from '#shared/adapters/charts/adapters/nivo/nivo-defaults';
import { PIE_CHART_PRESENTATION } from '#shared/adapters/charts/adapters/nivo/pie-chart-presentation';
import { PieTooltip } from '#shared/adapters/charts/adapters/nivo/pie-tooltip';
import type { PieChartProps } from '#shared/adapters/charts/ports/chart-port';

export const NivoPieChart = ({
  data,
  height = DEFAULT_CHART_HEIGHT,
  colors,
  showLegend,
}: PieChartProps): React.JSX.Element => {
  const pieData = useMemo(() => [...mapChartDataToNivoPie(data)], [data]);
  const total = data.reduce((sum, datum) => sum + datum.value, 0);
  const centerLayer = useMemo(() => createPieCenterLayer(total), [total]);
  const chartColors = useMemo(() => {
    const copiedColors = cloneChartColors(colors);
    return copiedColors === undefined ? undefined : [...copiedColors];
  }, [colors]);
  const layers = useMemo(
    (): readonly PieLayer<NivoPieDataPoint>[] => [
      'arcs',
      centerLayer,
      'legends',
    ],
    [centerLayer],
  );
  const legends = useMemo(
    () => (showLegend ? [PIE_CHART_PRESENTATION.legendRight] : []),
    [showLegend],
  );
  const margin = useMemo(
    () =>
      showLegend
        ? PIE_CHART_PRESENTATION.marginWithLegend
        : PIE_CHART_PRESENTATION.marginWithoutLegend,
    [showLegend],
  );
  const chartStyle = useMemo((): React.CSSProperties => ({ height }), [height]);

  return (
    <div className="overflow-visible" style={chartStyle}>
      <ResponsivePie
        data={pieData}
        margin={margin}
        innerRadius={PIE_CHART_PRESENTATION.innerRadius}
        padAngle={0}
        cornerRadius={0}
        colors={chartColors}
        enableArcLabels={false}
        enableArcLinkLabels={false}
        tooltip={PieTooltip}
        layers={layers}
        theme={PIE_CHART_PRESENTATION.theme}
        legends={legends}
      />
    </div>
  );
};
