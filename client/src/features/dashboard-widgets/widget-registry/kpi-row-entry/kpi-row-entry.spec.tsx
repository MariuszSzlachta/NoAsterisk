import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useKpiWidget } from '#features/dashboard-widgets/ui/hooks/useKpiWidget';
import { KpiRowEntry } from '#features/dashboard-widgets/widget-registry/kpi-row-entry';

vi.mock('#features/dashboard-widgets/ui/hooks/useKpiWidget', () => ({
  useKpiWidget: vi.fn<typeof useKpiWidget>(),
}));

const mockUseKpiWidget = vi.mocked(useKpiWidget);
const sources = { budgets: [], categories: [], transactions: [] };

describe('KpiRowEntry', () => {
  it('renders loaded KPI values in the dashboard row', () => {
    mockUseKpiWidget.mockReturnValue({
      status: 'loaded',
      data: [
        {
          label: 'Saldo',
          value: '1 250 zł',
          icon: <span aria-hidden="true">Coin</span>,
        },
      ],
    });

    render(<KpiRowEntry {...sources} />);

    expect(screen.getByText('Saldo')).not.toBeNull();
    expect(screen.getByText('1 250 zł')).not.toBeNull();
  });
});
