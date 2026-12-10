import { afterEach, describe, expect, it, vi } from 'vitest';

import { acknowledgeUpload } from '#features/user-settings/api/synchronize-vault/acknowledge-upload';
import { pendingUploadState } from '#features/user-settings/api/synchronize-vault/pending-upload-state';
import type { PendingUpload } from '#features/user-settings/api/synchronize-vault/types';
import { persistenceSyncMetadata } from '#shared/adapters/persistence';

afterEach(() => {
  pendingUploadState.clear();
  vi.restoreAllMocks();
});

describe('acknowledgeUpload', () => {
  it('checks the session, records the acknowledged revision, then clears the upload', () => {
    const upload: PendingUpload = {
      generation: 1,
      context: {
        accountId: 'account',
        workspaceId: 'workspace',
        vaultId: 'vault',
        keyId: 'key',
        deviceId: 'device',
      },
      observedRevision: 1,
      highWaterEnvelopeHash: 'hash-1',
      snapshot: {
        vaultId: 'vault',
        keyId: 'key',
        deviceId: 'device',
        revision: 2,
        previousEnvelopeHash: 'hash-1',
        envelopeHash: 'hash-2',
        header: 'header',
        ciphertext: 'ciphertext',
        signature: 'signature',
        signingPublicKey: 'public-key',
        createdAt: '2026-12-10T00:00:00.000Z',
      },
      mutationVersion: 4,
    };
    const markSynced = vi
      .spyOn(persistenceSyncMetadata, 'markSynced')
      .mockImplementation(() => undefined);
    const assertCurrent = vi.fn<() => void>(() => {
      expect(markSynced).not.toHaveBeenCalled();
    });
    markSynced.mockImplementation(() => {
      expect(assertCurrent).toHaveBeenCalledOnce();
    });
    pendingUploadState.setUpload(upload);
    pendingUploadState.setUnsubscribe(() => {
      expect(markSynced).toHaveBeenCalledOnce();
    });

    const result = acknowledgeUpload(upload, assertCurrent);

    expect(assertCurrent).toHaveBeenCalledOnce();
    expect(markSynced).toHaveBeenCalledWith(
      2,
      upload.snapshot.createdAt,
      'hash-2',
      4,
    );
    expect(result).toEqual({ status: 'saved', snapshot: upload.snapshot });
    expect(pendingUploadState.getUpload()).toBeUndefined();
  });
});
