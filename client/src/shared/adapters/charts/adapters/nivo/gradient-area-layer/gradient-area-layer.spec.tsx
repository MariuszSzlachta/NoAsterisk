import { createElement } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { GradientAreaLayer } from '#shared/adapters/charts/adapters/nivo/gradient-area-layer';

describe('GradientAreaLayer', () => {
  it('renders the corresponding gradient and filled area path', () => {
    const { container } = render(
      createElement(GradientAreaLayer, {
        series: [
          {
            id: 'income',
            color: '#34d399',
            data: [
              { data: { x: 'Jan', y: 100 } },
              { data: { x: 'Feb', y: 50 } },
            ],
          },
        ],
        xScale: (value: string) => (value === 'Jan' ? 0 : 20),
        yScale: (value: number) => 100 - value,
        innerHeight: 100,
      }),
    );

    expect(container.querySelector('linearGradient')?.id).toBe('areaGradient0');
    expect(container.querySelector('path')?.getAttribute('d')).toBe(
      'M0,0 L20,50 L20,100 L0,100 Z',
    );
  });
});
