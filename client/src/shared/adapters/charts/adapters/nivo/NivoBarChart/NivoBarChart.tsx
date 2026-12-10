import { useMemo } from 'react';
import { ResponsiveBar } from '@nivo/bar';

import { BAR_CHART_PRESENTATION } from '#shared/adapters/charts/adapters/nivo/bar-chart-presentation';
import { cloneChartColors } from '#shared/adapters/charts/adapters/nivo/clone-chart-colors';
import { formatNivoBarLabel } from '#shared/adapters/charts/adapters/nivo/format-nivo-bar-label';
import { mapChartDataToNivoBar } from '#shared/adapters/charts/adapters/nivo/map-chart-data-to-nivo-bar';
import { DEFAULT_CHART_HEIGHT } from '#shared/adapters/charts/adapters/nivo/nivo-defaults';
import type { BarChartProps } from '#shared/adapters/charts/ports/chart-port';

export const NivoBarChart = ({
  data,
  height = DEFAULT_CHART_HEIGHT,
  colors,
  showGrid = false,
}: BarChartProps): React.JSX.Element => {
  const barData = useMemo(() => [...mapChartDataToNivoBar(data)], [data]);
  const chartColors = useMemo(() => {
    const copiedColors = cloneChartColors(colors);
    return copiedColors === undefined ? undefined : [...copiedColors];
  }, [colors]);
  const chartStyle = useMemo((): React.CSSProperties => ({ height }), [height]);

  return (
    <div style={chartStyle}>
      <ResponsiveBar
        data={barData}
        keys={BAR_CHART_PRESENTATION.keys}
        indexBy="id"
        layout="horizontal"
        margin={BAR_CHART_PRESENTATION.margin}
        enableGridX={showGrid}
        enableGridY={false}
        colors={chartColors}
        colorBy="indexValue"
        borderRadius={3}
        padding={0.3}
        enableLabel
        label={formatNivoBarLabel}
        labelSkipWidth={20}
        labelPosition="end"
        labelOffset={8}
        labelTextColor={BAR_CHART_PRESENTATION.labelTextColor}
        axisLeft={BAR_CHART_PRESENTATION.axisLeft}
        axisBottom={null}
        theme={BAR_CHART_PRESENTATION.theme}
      />
    </div>
  );
};
