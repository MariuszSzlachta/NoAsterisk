import type { TooltipPlacement } from '#shared/ui/Tooltip/types';

interface TooltipPlacementOptions {
  readonly placement: TooltipPlacement;
  readonly noFlip: boolean;
  readonly flipThreshold: number;
  readonly triggerTop: number;
  readonly triggerBottom: number;
  readonly viewportHeight: number;
}

export const resolveTooltipPlacement = ({
  placement,
  noFlip,
  flipThreshold,
  triggerTop,
  triggerBottom,
  viewportHeight,
}: TooltipPlacementOptions): TooltipPlacement => {
  if (noFlip) {
    return placement;
  }

  if (placement === 'top' && triggerTop < flipThreshold) {
    return 'bottom';
  }

  if (
    placement === 'bottom' &&
    viewportHeight - triggerBottom < flipThreshold
  ) {
    return 'top';
  }

  return placement;
};
