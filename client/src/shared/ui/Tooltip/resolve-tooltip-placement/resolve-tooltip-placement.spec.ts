import { describe, expect, it } from 'vitest';

import { resolveTooltipPlacement } from '#shared/ui/Tooltip/resolve-tooltip-placement';

describe('resolveTooltipPlacement', () => {
  it('flips a top tooltip when the trigger is closer than the threshold', () => {
    expect(
      resolveTooltipPlacement({
        placement: 'top',
        noFlip: false,
        flipThreshold: 60,
        triggerTop: 40,
        triggerBottom: 60,
        viewportHeight: 800,
      }),
    ).toBe('bottom');
  });

  it('flips a bottom tooltip when the remaining viewport space is too small', () => {
    expect(
      resolveTooltipPlacement({
        placement: 'bottom',
        noFlip: false,
        flipThreshold: 60,
        triggerTop: 700,
        triggerBottom: 760,
        viewportHeight: 800,
      }),
    ).toBe('top');
  });

  it('preserves placement when flipping is disabled or not needed', () => {
    expect(
      resolveTooltipPlacement({
        placement: 'left',
        noFlip: false,
        flipThreshold: 60,
        triggerTop: 40,
        triggerBottom: 760,
        viewportHeight: 800,
      }),
    ).toBe('left');
    expect(
      resolveTooltipPlacement({
        placement: 'top',
        noFlip: true,
        flipThreshold: 60,
        triggerTop: 20,
        triggerBottom: 40,
        viewportHeight: 800,
      }),
    ).toBe('top');
  });
});
