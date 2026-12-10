import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ConnectionErrorScreen } from '#app/routing/ConnectionErrorScreen/ConnectionErrorScreen';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('ConnectionErrorScreen', () => {
  it('shows the network error and retries the failed connection', () => {
    const onRetry = vi.fn<() => void>();

    render(<ConnectionErrorScreen onRetry={onRetry} />);

    expect(
      screen.getByRole('heading', { name: 'connectionError.title' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'connectionError.description',
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'connectionError.retry' }),
    );

    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('reports a non-network profile failure', () => {
    const onRetry = vi.fn<() => void>();

    render(<ConnectionErrorScreen network={false} onRetry={onRetry} />);

    expect(screen.getByRole('alert')).toHaveTextContent(
      'connectionError.profileFailed',
    );
  });
});
