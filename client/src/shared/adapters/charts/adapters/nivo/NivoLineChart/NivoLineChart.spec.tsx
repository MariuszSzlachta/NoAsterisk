import { createElement } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { NivoLineChart } from '#shared/adapters/charts/adapters/nivo/NivoLineChart';

vi.mock('@nivo/line', async () => {
  const react = await import('react');

  return {
    ResponsiveLine: ({
      data,
      margin,
      legends,
    }: {
      readonly data: readonly { readonly id: string }[];
      readonly margin: { readonly left: number };
      readonly legends: readonly { readonly anchor: string }[];
    }): React.JSX.Element =>
      react.createElement(
        'output',
        { 'data-testid': 'nivo-line-data' },
        `${data.map((series) => series.id).join('|')};left=${String(margin.left)};legends=${String(legends.length)}`,
      ),
  };
});

describe('NivoLineChart', () => {
  it('forwards series order and the matching legend margin to Nivo', () => {
    render(
      createElement(NivoLineChart, {
        data: [
          { id: 'income', data: [{ x: 'Jan', y: 120 }] },
          { id: 'expense', data: [{ x: 'Jan', y: 80 }] },
        ],
        showLegend: true,
      }),
    );

    expect(screen.getByTestId('nivo-line-data')).toHaveTextContent(
      'income|expense;left=48;legends=1',
    );
  });
});
