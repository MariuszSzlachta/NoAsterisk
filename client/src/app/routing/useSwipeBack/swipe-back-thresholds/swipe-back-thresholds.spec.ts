import { describe, expect, it } from 'vitest';

import { SWIPE_BACK_THRESHOLDS } from '#app/routing/useSwipeBack/swipe-back-thresholds';

describe('SWIPE_BACK_THRESHOLDS', () => {
  it('defines the swipe start edge, trigger distance, and direction ratio', () => {
    expect(SWIPE_BACK_THRESHOLDS).toEqual({
      startEdgePx: 40,
      triggerDistancePx: 80,
      directionRatio: 1.5,
    });
  });
});
