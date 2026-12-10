import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Modal } from '#shared/ui/Modal';

describe('Modal', () => {
  it('labels the dialog and closes it on Escape', async () => {
    const onClose = vi.fn<() => void>();
    render(
      <Modal
        isOpen
        title="Usuń kategorię"
        closeLabel="Zamknij"
        onClose={onClose}
      >
        Czy na pewno?
      </Modal>,
    );

    expect(
      screen.getByRole('dialog', { name: 'Usuń kategorię' }),
    ).toHaveTextContent('Czy na pewno?');

    await userEvent.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalledOnce();
  });
});
