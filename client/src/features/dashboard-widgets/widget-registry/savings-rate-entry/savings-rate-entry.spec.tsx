import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useSavingsRateWidget } from '#features/dashboard-widgets/ui/hooks/useSavingsRateWidget';
import { SavingsRateEntry } from '#features/dashboard-widgets/widget-registry/savings-rate-entry';

vi.mock('#features/dashboard-widgets/ui/hooks/useSavingsRateWidget', () => ({
  useSavingsRateWidget: vi.fn<typeof useSavingsRateWidget>(),
}));

const mockUseSavingsRateWidget = vi.mocked(useSavingsRateWidget);
const sources = { budgets: [], categories: [], transactions: [] };

describe('SavingsRateEntry', () => {
  it('renders the savings rate returned by its widget query', () => {
    mockUseSavingsRateWidget.mockReturnValue({
      status: 'loaded',
      data: {
        rate: 25,
        savedAmount: '250 zł',
        income: '1 000 zł',
        color: 'var(--income)',
        strokeOffset: 100,
      },
    });

    render(<SavingsRateEntry {...sources} />);

    expect(screen.getByText('Stopa oszczędności')).not.toBeNull();
    expect(screen.getByText('25%')).not.toBeNull();
    expect(screen.getByText('250 zł z 1 000 zł')).not.toBeNull();
  });
});
