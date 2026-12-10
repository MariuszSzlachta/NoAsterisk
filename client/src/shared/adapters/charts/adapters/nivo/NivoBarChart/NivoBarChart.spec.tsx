import { createElement } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { NivoBarChart } from '#shared/adapters/charts/adapters/nivo/NivoBarChart';

vi.mock('@nivo/bar', async () => {
  const react = await import('react');

  return {
    ResponsiveBar: ({
      data,
    }: {
      readonly data: readonly {
        readonly label: string;
        readonly value: number;
      }[];
    }): React.JSX.Element =>
      react.createElement(
        'output',
        { 'data-testid': 'nivo-bar-data' },
        data.map((point) => `${point.label}:${String(point.value)}`).join('|'),
      ),
  };
});

describe('NivoBarChart', () => {
  it('passes value-sorted categories to the Nivo adapter', () => {
    render(
      createElement(NivoBarChart, {
        data: [
          { label: 'Rent', value: 900 },
          { label: 'Groceries', value: 80 },
        ],
      }),
    );

    expect(screen.getByTestId('nivo-bar-data')).toHaveTextContent(
      'Groceries:80|Rent:900',
    );
  });
});
