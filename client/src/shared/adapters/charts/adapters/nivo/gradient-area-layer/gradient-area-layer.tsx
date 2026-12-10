import { buildGradientAreaPaths } from '#shared/adapters/charts/adapters/nivo/build-gradient-area-paths';
import type { GradientAreaLayerProps } from '#shared/adapters/charts/adapters/nivo/gradient-area-layer/types';

export const GradientAreaLayer = ({
  series,
  xScale,
  yScale,
  innerHeight,
}: GradientAreaLayerProps): React.JSX.Element => {
  const paths = buildGradientAreaPaths(series, xScale, yScale, innerHeight);

  return (
    <g>
      <defs>
        {series.map((item, index) => (
          <linearGradient
            key={item.id}
            id={`areaGradient${String(index)}`}
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop offset="0%" stopColor={item.color} stopOpacity={0.18} />
            <stop offset="100%" stopColor={item.color} stopOpacity={0} />
          </linearGradient>
        ))}
      </defs>
      {paths.map((path) => (
        <path key={path.id} d={path.path} fill={`url(#${path.gradientId})`} />
      ))}
    </g>
  );
};
