import type { LastPointLayerProps } from '#shared/adapters/charts/adapters/nivo/last-point-layer/types';
import { mapLastLinePointsToChart } from '#shared/adapters/charts/adapters/nivo/map-last-line-points-to-chart';
import { COLOR_SURFACE } from '#shared/adapters/charts/adapters/nivo/nivo-defaults';

export const LastPointLayer = ({
  series,
  xScale,
  yScale,
}: LastPointLayerProps): React.JSX.Element => {
  const points = mapLastLinePointsToChart(series, xScale, yScale);

  return (
    <g>
      {points.map((point) => (
        <circle
          key={point.id}
          cx={point.x}
          cy={point.y}
          r={3.5}
          fill={point.color}
          stroke={COLOR_SURFACE}
          strokeWidth={2}
        />
      ))}
    </g>
  );
};
