import { describe, expect, it } from 'vitest';

import { buildTooltipStyle } from '#shared/ui/Tooltip/build-tooltip-style';

describe('buildTooltipStyle', () => {
  it('preserves the position and applies the configured maximum width', () => {
    expect(
      buildTooltipStyle(
        { top: 24, left: 80, transform: 'translate(-50%, -100%)' },
        240,
      ),
    ).toEqual({
      top: 24,
      left: 80,
      transform: 'translate(-50%, -100%)',
      maxWidth: '240px',
    });
  });
});
