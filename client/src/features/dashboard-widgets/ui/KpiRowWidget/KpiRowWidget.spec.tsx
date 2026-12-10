import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { KpiItemVM } from '#features/dashboard-widgets/model/types';
import { KpiRowWidget } from '#features/dashboard-widgets/ui/KpiRowWidget';

const KPI_ITEMS: readonly KpiItemVM[] = [
  { label: 'Saldo', value: '1 000 zł', icon: <span>Saldo icon</span> },
  {
    label: 'Wydatki',
    value: '200 zł',
    icon: <span>Wydatki icon</span>,
  },
];

describe('KpiRowWidget', () => {
  it('renders each provided KPI label and value', () => {
    render(<KpiRowWidget items={KPI_ITEMS} />);

    expect(screen.getByText('Saldo')).toBeInTheDocument();
    expect(screen.getByText('1 000 zł')).toBeInTheDocument();
    expect(screen.getByText('Wydatki')).toBeInTheDocument();
    expect(screen.getByText('200 zł')).toBeInTheDocument();
  });
});
