import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import { useToast } from '#shared/hooks/useToast';
import { i18n, i18nReady } from '#shared/i18n';
import { ToastContainer } from '#shared/ui/Toast';

describe('ToastContainer', () => {
  afterEach(() => {
    useToast.setState({ toasts: [] });
  });

  it('announces and removes an active toast', async () => {
    await i18nReady;
    useToast.setState({
      toasts: [{ id: 'toast-1', message: 'Zapisano zmiany', kind: 'success' }],
    });
    render(<ToastContainer />);

    expect(screen.getByRole('alert')).toHaveTextContent('Zapisano zmiany');
    await userEvent.click(
      screen.getByRole('button', {
        name: i18n.t('settings.confirmDialog.closeLabel'),
      }),
    );

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
