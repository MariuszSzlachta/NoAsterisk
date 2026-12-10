import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { createPieCenterLayer } from '#shared/adapters/charts/adapters/nivo/create-pie-center-layer';

describe('createPieCenterLayer', () => {
  it('renders the total and its monthly unit at the chart center', () => {
    const total = 1234567;
    const PieCenterLayer = createPieCenterLayer(total);

    render(<PieCenterLayer centerX={120} centerY={80} />);

    expect(screen.getByText(total.toLocaleString('pl-PL'))).toBeInTheDocument();
    expect(screen.getByText('zł / mies.')).toBeInTheDocument();
  });
});
