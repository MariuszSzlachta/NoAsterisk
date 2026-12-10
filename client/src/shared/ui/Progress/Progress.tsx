import { useMemo } from 'react';

import { PROGRESS_COLOR_CLASSES } from '#shared/ui/Progress/color-classes';
import type { ProgressProps } from '#shared/ui/Progress/types';

export const Progress = ({
  value,
  max = 100,
  color = 'primary',
  className = '',
}: ProgressProps): React.JSX.Element => {
  const progressMax = Math.max(0, max);
  const progressValue = Math.min(progressMax, Math.max(0, value));
  const percentage =
    progressMax === 0 ? 0 : (progressValue / progressMax) * 100;
  const fillStyle = useMemo(
    () => ({ width: `${String(percentage)}%` }),
    [percentage],
  );

  return (
    <div
      className={`h-2 w-full overflow-hidden rounded-full bg-surface-3 ${className}`}
      role="progressbar"
      aria-valuenow={progressValue}
      aria-valuemin={0}
      aria-valuemax={progressMax}
    >
      <div
        className={`h-full rounded-full transition-all duration-300 ${PROGRESS_COLOR_CLASSES[color]}`}
        style={fillStyle}
      />
    </div>
  );
};
