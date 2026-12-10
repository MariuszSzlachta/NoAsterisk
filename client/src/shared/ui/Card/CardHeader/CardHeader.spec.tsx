import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { CardHeader } from '#shared/ui/Card/CardHeader';

describe('CardHeader', () => {
  it('renders its title, optional subtitle and action', () => {
    render(
      <CardHeader
        title="Transactions"
        subtitle="Previous month"
        action={<button type="button">Export</button>}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Transactions' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Previous month')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Export' })).toBeInTheDocument();
  });

  it('omits the subtitle when it is not provided', () => {
    render(<CardHeader title="Transactions" />);

    expect(
      screen.getByRole('heading', { name: 'Transactions' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Previous month')).not.toBeInTheDocument();
  });
});
