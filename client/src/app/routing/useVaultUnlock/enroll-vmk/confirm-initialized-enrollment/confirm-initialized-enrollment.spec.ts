import { beforeEach, describe, expect, it, vi } from 'vitest';

import { hydrateFinancialStores } from '#app/providers/hydrate-financial-stores';
import { confirmInitializedEnrollment } from '#app/routing/useVaultUnlock/enroll-vmk/confirm-initialized-enrollment';
import { deviceSigningKey } from '#shared/adapters/vault-protocol/device-signing-key';
import { buildEnrollmentTranscript } from '#shared/adapters/vault-protocol/enrollment-transcript/testing/build-transcript';
import { vaultEnrollment } from '#shared/api/vault-protocol/vault-enrollment';

const boundary = vi.hoisted(() => ({
  hydrate: vi.fn<typeof hydrateFinancialStores>(),
  confirm: vi.fn<typeof vaultEnrollment.confirm>(),
}));
vi.mock('#app/providers/hydrate-financial-stores', () => ({
  hydrateFinancialStores: boundary.hydrate,
}));
vi.mock('#shared/api/vault-protocol/vault-enrollment', () => ({
  vaultEnrollment: { confirm: boundary.confirm },
}));
vi.mock('#app/routing/useVaultUnlock/complete-enrollment-restore', () => ({
  completeEnrollmentRestore: vi.fn<() => Promise<void>>(() =>
    Promise.resolve(),
  ),
}));

describe('confirmInitializedEnrollment', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });
  it('should restore only after server confirmation and reject failed restoration before publishing an unlock', async () => {
    const signing = await deviceSigningKey.generate();
    boundary.confirm.mockResolvedValue(undefined);
    const restore = vi.fn<() => Promise<void>>(() => {
      expect(boundary.confirm).toHaveBeenCalledOnce();
      return Promise.reject(new Error('Restore failed'));
    });
    await expect(
      confirmInitializedEnrollment(
        buildEnrollmentTranscript(),
        'a'.repeat(64),
        signing.privateKey,
        () => {},
        () => true,
        restore,
      ),
    ).rejects.toThrow('Restore failed');
    expect(boundary.hydrate).not.toHaveBeenCalled();
    expect(restore).toHaveBeenCalledOnce();
  });
  it('never hydrates or confirms an invalidated native initialization', async () => {
    const signing = await deviceSigningKey.generate();
    await expect(
      confirmInitializedEnrollment(
        buildEnrollmentTranscript(),
        'a'.repeat(64),
        signing.privateKey,
        () => {},
        () => false,
      ),
    ).rejects.toThrow('invalidated');
    expect(boundary.hydrate).not.toHaveBeenCalled();
    expect(boundary.confirm).not.toHaveBeenCalled();
  });
  it('never confirms if hydration fails or invalidates the flow during its await', async () => {
    const signing = await deviceSigningKey.generate();
    for (const rejected of [false, true]) {
      boundary.hydrate.mockClear();
      boundary.hydrate.mockImplementation(() =>
        rejected
          ? Promise.reject(new Error('Hydration failed'))
          : Promise.resolve(),
      );
      await expect(
        confirmInitializedEnrollment(
          buildEnrollmentTranscript(),
          'a'.repeat(64),
          signing.privateKey,
          () => {
            if (!rejected && boundary.hydrate.mock.calls.length > 0) {
              throw new Error('Cancelled');
            }
          },
          () => true,
        ),
      ).rejects.toThrow(rejected ? 'Hydration failed' : 'Cancelled');
      expect(boundary.confirm).not.toHaveBeenCalled();
    }
  });
});
