import { useEffect, useMemo, useState } from 'react';
import type { AxisProps, AxisTickProps } from '@nivo/axes';
import { ResponsiveLine } from '@nivo/line';

import { cloneChartColors } from '#shared/adapters/charts/adapters/nivo/clone-chart-colors';
import { LastXAxisTick } from '#shared/adapters/charts/adapters/nivo/LastXAxisTick';
import { LINE_CHART_PRESENTATION } from '#shared/adapters/charts/adapters/nivo/line-chart-presentation';
import { DEFAULT_CHART_HEIGHT } from '#shared/adapters/charts/adapters/nivo/nivo-defaults';
import { selectLineChartMargin } from '#shared/adapters/charts/adapters/nivo/select-line-chart-margin';
import {
  computeYTickValues,
  formatAxisValue,
} from '#shared/adapters/charts/adapters/nivo/utils/axis';
import type { LineChartProps } from '#shared/adapters/charts/ports/chart-port';

export const NivoLineChart = ({
  data,
  height = DEFAULT_CHART_HEIGHT,
  colors,
  compactOnMobile = false,
  hideLegendOnMobile = false,
  xAxisLastTickOffset = 0,
  mobileXAxisLastTickOffset = 0,
  showLegend,
  showGrid = true,
  axisBottom,
  axisLeft,
}: LineChartProps): React.JSX.Element => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (!compactOnMobile) {
      return;
    }

    const mediaQuery = window.matchMedia('(max-width: 1023px)');
    const updateViewport = (): void => {
      setIsMobile(mediaQuery.matches);
    };
    updateViewport();
    mediaQuery.addEventListener('change', updateViewport);

    return () => {
      mediaQuery.removeEventListener('change', updateViewport);
    };
  }, [compactOnMobile]);

  const mobileCompact = isMobile && compactOnMobile;
  const showChartLegend =
    showLegend === true && !(mobileCompact && hideLegendOnMobile);
  const legendValues = mobileCompact
    ? LINE_CHART_PRESENTATION.legends.compactMobile
    : LINE_CHART_PRESENTATION.legends.desktop;
  const legends = showChartLegend
    ? legendValues
    : LINE_CHART_PRESENTATION.legends.empty;
  const margin = selectLineChartMargin(showChartLegend, mobileCompact);
  const bottomTickValues =
    axisBottom && mobileCompact
      ? (axisBottom.mobileTickValues ?? axisBottom.tickValues)
      : axisBottom?.tickValues;
  const lastTickOffset = mobileCompact
    ? mobileXAxisLastTickOffset
    : xAxisLastTickOffset;
  const renderBottomTick = useMemo(():
    | ((props: AxisTickProps<string | number>) => React.JSX.Element)
    | undefined => {
    if (lastTickOffset <= 0 || !bottomTickValues) {
      return undefined;
    }

    return (props) => (
      <LastXAxisTick
        {...props}
        lastTickIndex={bottomTickValues.length - 1}
        lastTickOffset={lastTickOffset}
      />
    );
  }, [bottomTickValues, lastTickOffset]);
  const bottomAxis = useMemo(
    () =>
      axisBottom
        ? {
            legend: axisBottom.label,
            tickPadding: 10,
            ...(bottomTickValues ? { tickValues: bottomTickValues } : {}),
            ...(renderBottomTick ? { renderTick: renderBottomTick } : {}),
          }
        : { tickPadding: 10 },
    [axisBottom, bottomTickValues, renderBottomTick],
  );
  const leftTickValues = useMemo(
    () => axisLeft?.tickValues ?? computeYTickValues(data),
    [axisLeft?.tickValues, data],
  );
  const leftAxis = useMemo<AxisProps<number>>(
    () =>
      axisLeft
        ? {
            legend: axisLeft.label,
            legendOffset: -40,
            legendPosition: 'middle',
            tickPadding: 10,
            tickValues: leftTickValues,
            format: formatAxisValue,
          }
        : {
            tickPadding: 10,
            tickValues: leftTickValues,
            format: formatAxisValue,
          },
    [axisLeft, leftTickValues],
  );
  const chartColors = useMemo(() => {
    const copiedColors = cloneChartColors(colors);
    return copiedColors === undefined ? undefined : [...copiedColors];
  }, [colors]);
  const chartStyle = useMemo((): React.CSSProperties => ({ height }), [height]);

  return (
    <div style={chartStyle}>
      <ResponsiveLine
        data={data}
        margin={margin}
        xScale={LINE_CHART_PRESENTATION.xScale}
        yScale={LINE_CHART_PRESENTATION.yScale}
        curve="linear"
        enableGridX={false}
        enableGridY={showGrid}
        enableArea={false}
        colors={chartColors}
        lineWidth={2.2}
        pointSize={0}
        enablePointLabel={false}
        layers={LINE_CHART_PRESENTATION.layers}
        axisBottom={bottomAxis}
        axisLeft={leftAxis}
        theme={LINE_CHART_PRESENTATION.theme}
        legends={legends}
      />
    </div>
  );
};
