import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { LegendRow } from '#features/dashboard-widgets/ui/CategoryDonutWidget/LegendRow';
import type { LegendItem } from '#features/dashboard-widgets/ui/CategoryDonutWidget/useCategoryLegend';

const LEGEND_ITEM: LegendItem = {
  label: 'Zakupy',
  percent: 24,
  color: 'var(--cat-groceries)',
  isGrouped: false,
};

describe('LegendRow', () => {
  it('shows the category, rounded share, and matching color swatch', () => {
    render(
      <ul>
        <LegendRow item={LEGEND_ITEM} />
      </ul>,
    );

    expect(screen.getByText('Zakupy')).toBeInTheDocument();
    expect(screen.getByText('24%')).toBeInTheDocument();
    expect(screen.getByRole('listitem')).toHaveAttribute('title', 'Zakupy');
    expect(screen.getByRole('listitem').querySelector('span')).toHaveStyle({
      backgroundColor: 'var(--cat-groceries)',
    });
  });
});
