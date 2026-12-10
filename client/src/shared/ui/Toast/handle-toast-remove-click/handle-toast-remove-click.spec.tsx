import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import { useToast } from '#shared/hooks/useToast';
import { handleToastRemoveClick } from '#shared/ui/Toast/handle-toast-remove-click';

describe('handleToastRemoveClick', () => {
  afterEach(() => {
    useToast.setState({ toasts: [] });
  });

  it('removes the toast identified by the clicked button', async () => {
    useToast.setState({
      toasts: [{ id: 'toast-1', message: 'Saved', kind: 'success' }],
    });

    render(
      <button
        type="button"
        data-toast-id="toast-1"
        onClick={handleToastRemoveClick}
      >
        Close
      </button>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Close' }));

    expect(useToast.getState().toasts).toEqual([]);
  });
});
