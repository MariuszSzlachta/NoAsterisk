import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { LastXAxisTick } from '#shared/adapters/charts/adapters/nivo/LastXAxisTick';
import type { LastXAxisTickProps } from '#shared/adapters/charts/adapters/nivo/LastXAxisTick/types';

describe('LastXAxisTick', () => {
  it('applies the offset only to the last tick and preserves the axis text', () => {
    const props = {
      tickIndex: 2,
      value: 'Mar',
      x: 10,
      y: 20,
      lineY: 4,
      textX: 0,
      textY: 0,
      textBaseline: 'middle',
      textAnchor: 'end',
      rotate: -45,
      theme: {
        line: { stroke: '#000' },
        text: {
          fontFamily: 'sans-serif',
          fontSize: 12,
          fill: '#333',
          outlineWidth: 0,
          outlineColor: 'transparent',
          outlineOpacity: 0,
        },
      },
      lastTickIndex: 2,
      lastTickOffset: 12,
    } satisfies LastXAxisTickProps;

    const { container } = render(<LastXAxisTick {...props} />);

    expect(screen.getByText('Mar')).toBeInTheDocument();
    expect(container.querySelector('g')?.getAttribute('transform')).toBe(
      'translate(10, 20)',
    );
    expect(container.querySelector('text')?.getAttribute('transform')).toBe(
      'translate(-12, 0) rotate(-45)',
    );
  });
});
