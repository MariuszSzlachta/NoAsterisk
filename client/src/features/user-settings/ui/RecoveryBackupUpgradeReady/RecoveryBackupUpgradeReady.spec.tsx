import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { RecoveryBackupUpgradeView } from '#features/user-settings/model/recovery-backup-upgrade/types';
import { RecoveryBackupUpgradeReady } from '#features/user-settings/ui/RecoveryBackupUpgradeReady';

const createModel = (
  overrides: Partial<RecoveryBackupUpgradeView> = {},
): RecoveryBackupUpgradeView => ({
  title: 'Upgrade recovery backup',
  description: 'Create a newer recovery backup.',
  actionLabel: 'Start upgrade',
  canStart: true,
  message: undefined,
  hasError: false,
  handleStart: vi.fn<() => void>(),
  ...overrides,
});

describe('RecoveryBackupUpgradeReady', () => {
  it('shows a status message and starts the upgrade when requested', () => {
    const handleStart = vi.fn<() => void>();
    render(
      <RecoveryBackupUpgradeReady
        model={createModel({
          message: 'Your backup is ready.',
          handleStart,
        })}
      />,
    );

    expect(screen.getByRole('status')).toHaveTextContent(
      'Your backup is ready.',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Start upgrade' }));

    expect(handleStart).toHaveBeenCalledOnce();
  });

  it('shows error feedback and disables the action when the upgrade cannot start', () => {
    render(
      <RecoveryBackupUpgradeReady
        model={createModel({
          canStart: false,
          message: 'The backup could not be upgraded.',
          hasError: true,
        })}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'The backup could not be upgraded.',
    );
    expect(
      screen.getByRole('button', { name: 'Start upgrade' }),
    ).toBeDisabled();
  });
});
