import type { PieCenterLayerProps } from '#shared/adapters/charts/adapters/nivo/create-pie-center-layer/types';

export const createPieCenterLayer = (
  total: number,
): ((props: PieCenterLayerProps) => React.JSX.Element) => {
  const PieCenterLayer = ({
    centerX,
    centerY,
  }: PieCenterLayerProps): React.JSX.Element => (
    <g>
      <text
        x={centerX}
        y={centerY - 6}
        textAnchor="middle"
        className="fill-current font-sans text-2xl font-semibold tracking-tight text-foreground tabular-nums"
        fill="currentColor"
      >
        {total.toLocaleString('pl-PL')}
      </text>
      <text
        x={centerX}
        y={centerY + 14}
        textAnchor="middle"
        className="fill-current font-sans text-xs text-subtle"
        fill="currentColor"
      >
        zł / mies.
      </text>
    </g>
  );
  return PieCenterLayer;
};
