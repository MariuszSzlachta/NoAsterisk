import { createElement } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PieTooltip } from '#shared/adapters/charts/adapters/nivo/pie-tooltip';

describe('PieTooltip', () => {
  it('displays the category, localized amount, and matching color', () => {
    const color = '#5b7cfa';
    const props = {
      datum: { label: 'Groceries', value: 1234, color },
    };

    const { container } = render(createElement(PieTooltip, props));

    expect(screen.getByText('Groceries')).toBeInTheDocument();
    expect(
      screen.getByText(`${(1234).toLocaleString('pl-PL')} zł`),
    ).toBeInTheDocument();
    expect(container.querySelector('span')?.style.backgroundColor).toBe(color);
  });
});
