import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { RequireVault } from './RequireVault';

const mocks = vi.hoisted(() => ({ refetch: vi.fn(), profile: vi.fn() }));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('#features/user-settings', () => ({ useProfileQuery: mocks.profile }));
vi.mock('#app/routing/useVaultAutomaticSync', () => ({
  useVaultAutomaticSync: vi.fn(),
}));
vi.mock('#shared/adapters/persistence', () => ({
  encryptedPersistence: {
    subscribe: () => () => undefined,
    getSnapshot: () => 'locked',
  },
}));

describe('RequireVault', () => {
  it('allows retrying a failed profile request instead of loading indefinitely', () => {
    mocks.profile.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: 'failed',
      isNetworkError: true,
      refetch: mocks.refetch,
    });
    render(<RequireVault />);
    expect(screen.getByRole('alert')).toHaveTextContent(
      'connectionError.description',
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'connectionError.retry' }),
    );
    expect(mocks.refetch).toHaveBeenCalledOnce();
  });
});
