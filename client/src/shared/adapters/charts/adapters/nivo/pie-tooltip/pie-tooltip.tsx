import { useMemo } from 'react';

import type { PieTooltipProps } from '#shared/adapters/charts/adapters/nivo/pie-tooltip/types';

export const PieTooltip = ({ datum }: PieTooltipProps): React.JSX.Element => {
  const colorStyle = useMemo(
    (): React.CSSProperties => ({ backgroundColor: datum.color }),
    [datum.color],
  );

  return (
    <div className="rounded-md border border-border bg-surface px-3 py-1.5 text-sm shadow-card">
      <span
        className="mr-2 inline-block h-2.5 w-2.5 rounded-sm"
        style={colorStyle}
      />
      <span className="font-medium text-foreground">{datum.label}</span>
      <span className="ml-2 tabular-nums text-muted-foreground">
        {datum.value.toLocaleString('pl-PL')} zł
      </span>
    </div>
  );
};
