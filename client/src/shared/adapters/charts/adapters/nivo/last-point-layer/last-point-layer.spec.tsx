import { createElement } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { LastPointLayer } from '#shared/adapters/charts/adapters/nivo/last-point-layer';

describe('LastPointLayer', () => {
  it('renders the scaled last point for a series', () => {
    const props = {
      series: [
        {
          id: 'income',
          color: '#34d399',
          data: [
            { data: { x: 'Jan', y: 100 } },
            { data: { x: 'Feb', y: 150 } },
          ],
        },
      ],
      xScale: () => 20,
      yScale: (value: number) => 200 - value,
    };
    const { container } = render(createElement(LastPointLayer, props));

    const point = container.querySelector('circle');
    expect(point?.getAttribute('cx')).toBe('20');
    expect(point?.getAttribute('cy')).toBe('50');
  });
});
