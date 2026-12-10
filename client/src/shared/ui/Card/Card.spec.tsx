import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Card } from '#shared/ui/Card';

describe('Card', () => {
  it('keeps its child content available to users', () => {
    render(
      <Card>
        <h2>Budget overview</h2>
        <button type="button">Open budget</button>
      </Card>,
    );

    expect(
      screen.getByRole('heading', { name: 'Budget overview' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Open budget' }),
    ).toBeInTheDocument();
  });
});
