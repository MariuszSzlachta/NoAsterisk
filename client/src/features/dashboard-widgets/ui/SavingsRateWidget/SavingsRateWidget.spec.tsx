import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { SavingsRateVM } from '#features/dashboard-widgets/ui/hooks/useSavingsRateWidget';
import { SavingsRateWidget } from '#features/dashboard-widgets/ui/SavingsRateWidget';

const SAVINGS_RATE_DATA: SavingsRateVM = {
  rate: 25,
  savedAmount: '1 000,00 zł',
  income: '4 000,00 zł',
  color: 'var(--income)',
  strokeOffset: 100,
};

describe('SavingsRateWidget', () => {
  it('displays the rate and amounts with the matching ring color', () => {
    const { container } = render(
      <SavingsRateWidget data={SAVINGS_RATE_DATA} title="Stopa oszczędności" />,
    );

    expect(screen.getByText('25%')).toBeInTheDocument();
    expect(screen.getByText('1 000,00 zł z 4 000,00 zł')).toBeInTheDocument();
    expect(screen.getByText('25%')).toHaveStyle({ color: 'var(--income)' });
    expect(
      container.querySelector('circle[stroke="var(--income)"]'),
    ).toHaveAttribute('stroke-dashoffset', '100');
  });
});
