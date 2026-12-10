import type { LastXAxisTickProps } from '#shared/adapters/charts/adapters/nivo/LastXAxisTick/types';
import { toDominantBaseline } from '#shared/adapters/charts/adapters/nivo/to-dominant-baseline';
import { toTextAnchor } from '#shared/adapters/charts/adapters/nivo/to-text-anchor';

export const LastXAxisTick = ({
  tickIndex,
  value,
  x,
  y,
  lineY,
  textX,
  textY,
  textBaseline,
  textAnchor,
  rotate,
  theme,
  lastTickIndex,
  lastTickOffset,
}: LastXAxisTickProps): React.JSX.Element => {
  const offset = tickIndex === lastTickIndex ? -lastTickOffset : 0;

  return (
    <g transform={`translate(${String(x)}, ${String(y)})`}>
      <line x1={0} x2={0} y1={0} y2={lineY} style={theme.line} />
      <text
        dominantBaseline={toDominantBaseline(textBaseline)}
        textAnchor={toTextAnchor(textAnchor)}
        transform={`translate(${String(textX + offset)}, ${String(textY)}) rotate(${String(rotate)})`}
        style={theme.text}
      >
        {String(value)}
      </text>
    </g>
  );
};
