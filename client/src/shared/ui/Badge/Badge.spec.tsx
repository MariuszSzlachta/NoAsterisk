import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Badge } from '#shared/ui/Badge';

describe('Badge', () => {
  it('renders its label', () => {
    render(<Badge>Dochód</Badge>);

    expect(screen.getByText('Dochód')).toBeInTheDocument();
  });
});
