import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { AppShellSkeleton } from '#app/layouts/AppShell/AppShellSkeleton';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('AppShellSkeleton', () => {
  it('announces the loading state to assistive technology', () => {
    render(<AppShellSkeleton />);

    const loadingStatus = screen.getByRole('status');

    expect(loadingStatus).toHaveAttribute('aria-busy', 'true');
    expect(loadingStatus).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByText('common.loading')).toBeInTheDocument();
  });
});
