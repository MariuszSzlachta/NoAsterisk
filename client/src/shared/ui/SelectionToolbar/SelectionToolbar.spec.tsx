import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import {
  SelectionToolbar,
  type SelectionAction,
} from '#shared/ui/SelectionToolbar';

const ACTION_CLICK = vi.fn<() => void>();
const DISABLED_ACTION_CLICK = vi.fn<() => void>();
const ACTIONS_WITH_EXPORT: readonly SelectionAction[] = [
  { label: 'Export', onClick: ACTION_CLICK },
];
const DISABLED_ACTIONS: readonly SelectionAction[] = [
  { label: 'Disabled', onClick: DISABLED_ACTION_CLICK, disabled: true },
];

describe('SelectionToolbar', () => {
  const defaultProps = {
    count: 3,
    onClear: vi.fn<() => void>(),
    actions: [
      { label: 'Export', onClick: vi.fn<() => void>() },
      { label: 'Delete', onClick: vi.fn<() => void>(), variant: 'danger' },
    ] satisfies readonly SelectionAction[],
  };

  describe('rendering', () => {
    it('renders nothing when count is 0', () => {
      const { container } = render(
        <SelectionToolbar {...defaultProps} count={0} />,
      );

      expect(container).toBeEmptyDOMElement();
    });

    it('renders toolbar when count > 0', () => {
      render(<SelectionToolbar {...defaultProps} />);

      expect(screen.getByText('3')).toBeInTheDocument();
      expect(screen.getByText('zaznaczono')).toBeInTheDocument();
    });

    it('renders all action buttons', () => {
      render(<SelectionToolbar {...defaultProps} />);

      expect(screen.getByText('Export')).toBeInTheDocument();
      expect(screen.getByText('Delete')).toBeInTheDocument();
    });

    it('renders custom label', () => {
      render(<SelectionToolbar {...defaultProps} label="selected" />);

      expect(screen.getByText('selected')).toBeInTheDocument();
    });
  });

  describe('interaction', () => {
    it('calls onClear when close button clicked', async () => {
      const onClear = vi.fn<() => void>();
      render(<SelectionToolbar {...defaultProps} onClear={onClear} />);

      const closeBtn = screen.getByRole('button', { name: '' });
      await userEvent.click(closeBtn);

      expect(onClear).toHaveBeenCalledOnce();
    });

    it('calls action onClick when action clicked', async () => {
      render(
        <SelectionToolbar {...defaultProps} actions={ACTIONS_WITH_EXPORT} />,
      );

      await userEvent.click(screen.getByText('Export'));

      expect(ACTION_CLICK).toHaveBeenCalledOnce();
    });

    it('does not call onClick on disabled action', async () => {
      render(<SelectionToolbar {...defaultProps} actions={DISABLED_ACTIONS} />);

      await userEvent.click(screen.getByText('Disabled'));

      expect(DISABLED_ACTION_CLICK).not.toHaveBeenCalled();
    });
  });
});
