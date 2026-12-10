import { MAX_Y_TICKS } from '#shared/adapters/charts/adapters/nivo/utils/axis/computeYTickValues/max-y-ticks';
import { MIN_STEP_FOR_K_FORMAT } from '#shared/adapters/charts/adapters/nivo/utils/axis/computeYTickValues/min-step-for-k-format';
import { getYRange } from '#shared/adapters/charts/adapters/nivo/utils/axis/getYRange';
import { roundToNiceStep } from '#shared/adapters/charts/adapters/nivo/utils/axis/roundToNiceStep';
import type { ChartSeries } from '#shared/adapters/charts/ports/chart-port';

/**
 * Generates an array of evenly spaced "nice" tick values for the Y axis.
 * Returns concrete values so Nivo renders exactly these — no duplicates.
 */
export const computeYTickValues = (
  data: readonly ChartSeries[],
): readonly number[] => {
  const { min, max } = getYRange(data);
  const range = max - min;

  if (range === 0) {
    return [min];
  }

  const rawStep = range / MAX_Y_TICKS;
  const baseNiceStep = roundToNiceStep(rawStep);
  const niceStep =
    min >= 1000 && baseNiceStep < MIN_STEP_FOR_K_FORMAT
      ? MIN_STEP_FOR_K_FORMAT
      : baseNiceStep;

  const niceMin = Math.floor(min / niceStep) * niceStep;
  const niceMax = Math.ceil(max / niceStep) * niceStep;

  const tickCount = Math.floor((niceMax - niceMin) / niceStep) + 1;
  return Array.from(
    { length: Math.max(0, tickCount) },
    (_, index) => niceMin + index * niceStep,
  );
};
