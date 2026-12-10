import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Progress } from '#shared/ui/Progress';

describe('Progress', () => {
  it('exposes its value accessibly and caps the displayed fill', () => {
    render(<Progress value={120} max={100} />);

    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '100',
    );
    expect(screen.getByRole('progressbar').firstElementChild).toHaveStyle({
      width: '100%',
    });
  });
});
