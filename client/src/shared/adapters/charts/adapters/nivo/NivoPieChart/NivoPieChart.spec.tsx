import { createElement } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { NivoPieChart } from '#shared/adapters/charts/adapters/nivo/NivoPieChart';

vi.mock('@nivo/pie', async () => {
  const react = await import('react');

  return {
    ResponsivePie: ({
      data,
      legends,
    }: {
      readonly data: readonly {
        readonly label: string;
        readonly value: number;
      }[];
      readonly legends: readonly { readonly anchor: string }[];
    }): React.JSX.Element =>
      react.createElement(
        'output',
        { 'data-testid': 'nivo-pie-data' },
        `${data.map((point) => `${point.label}:${String(point.value)}`).join('|')};legends=${String(legends.length)}`,
      ),
  };
});

describe('NivoPieChart', () => {
  it('passes category values and the requested legend state to Nivo', () => {
    render(
      createElement(NivoPieChart, {
        data: [
          { label: 'Rent', value: 900 },
          { label: 'Groceries', value: 80 },
        ],
        showLegend: true,
      }),
    );

    expect(screen.getByTestId('nivo-pie-data')).toHaveTextContent(
      'Rent:900|Groceries:80;legends=1',
    );
  });
});
