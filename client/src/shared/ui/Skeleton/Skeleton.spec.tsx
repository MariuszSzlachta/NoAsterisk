import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Skeleton } from '#shared/ui/Skeleton';

describe('Skeleton', () => {
  it('hides its decorative placeholder from assistive technology', () => {
    const { container } = render(<Skeleton />);

    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });
});
