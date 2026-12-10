import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useRotationRecoveryConfirmation } from '#features/user-settings/ui/hooks/useRotationRecoveryConfirmation';
import { encryptedPersistence } from '#shared/adapters/persistence';
import { productIdentity } from '#shared/config/product-identity/product-identity';

const code = 'local-recovery-fixture';
describe('useRotationRecoveryConfirmation', () => {
  beforeEach(() => {
    vi.spyOn(encryptedPersistence, 'isUnlocked').mockReturnValue(true);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should cancel without approving the backup when the dialog is closed', async () => {
    const { result } = renderHook(() => useRotationRecoveryConfirmation());
    const backupResult = vi.fn<(confirmed: boolean) => void>();
    act(() => {
      void result.current
        .confirmRecoveryCode(code)
        .then(backupResult, backupResult);
    });
    expect(result.current.recoveryCode).toBe(code);
    act(() => {
      result.current.handleCancel();
    });
    await act(async () => {
      await Promise.resolve();
    });
    expect(backupResult).toHaveBeenCalledWith(false);
    expect(result.current.recoveryCode).toBeUndefined();
  });

  it('should discard the secret and cancel when the vault locks', async () => {
    const subscribe = vi
      .spyOn(encryptedPersistence, 'subscribe')
      .mockImplementation(() => () => {});
    const { result } = renderHook(() => useRotationRecoveryConfirmation());
    const backupResult = vi.fn<(confirmed: boolean) => void>();
    act(() => {
      void result.current
        .confirmRecoveryCode(code)
        .then(backupResult, backupResult);
    });
    vi.mocked(encryptedPersistence.isUnlocked).mockReturnValue(false);
    const subscription = subscribe.mock.calls[0];
    if (subscription === undefined) {
      throw new Error('Vault lock listener was not subscribed');
    }

    act(() => {
      subscription[0]();
    });
    await act(async () => {
      await Promise.resolve();
    });
    expect(backupResult).toHaveBeenCalledWith(false);
    expect(result.current.recoveryCode).toBeUndefined();
  });

  it('should resolve an outstanding confirmation when its screen unmounts', async () => {
    const { result, unmount } = renderHook(() =>
      useRotationRecoveryConfirmation(),
    );
    const backupResult = vi.fn<(confirmed: boolean) => void>();
    act(() => {
      void result.current
        .confirmRecoveryCode(code)
        .then(backupResult, backupResult);
    });
    unmount();
    await Promise.resolve();
    expect(backupResult).toHaveBeenCalledWith(false);
  });

  it('should refuse another confirmation when one is already pending', async () => {
    const { result } = renderHook(() => useRotationRecoveryConfirmation());
    const firstResult = vi.fn<(confirmed: boolean) => void>();
    act(() => {
      void result.current
        .confirmRecoveryCode(code)
        .then(firstResult, firstResult);
    });
    await expect(result.current.confirmRecoveryCode('another')).resolves.toBe(
      false,
    );
    expect(result.current.recoveryCode).toBe(code);
    act(() => {
      result.current.handleCancel();
    });
    await act(async () => {
      await Promise.resolve();
    });
    expect(firstResult).toHaveBeenCalledWith(false);
  });

  it('downloads a rotated backup using the canonical product filename', () => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:recovery');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);
    const { result } = renderHook(() => useRotationRecoveryConfirmation());

    act(() => {
      void result.current.confirmRecoveryCode(code);
    });
    act(() => {
      result.current.handleDownload();
    });

    expect(click).toHaveBeenCalledOnce();
    expect(click.mock.instances[0]).toHaveProperty(
      'download',
      productIdentity.recoveryFilename,
    );
    act(() => {
      result.current.handleCancel();
    });
  });
});
