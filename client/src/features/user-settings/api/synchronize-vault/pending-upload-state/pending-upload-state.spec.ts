import { afterEach, describe, expect, it, vi } from 'vitest';

import { pendingUploadState } from '#features/user-settings/api/synchronize-vault/pending-upload-state';
import type { PendingUpload } from '#features/user-settings/api/synchronize-vault/types';

afterEach(() => {
  pendingUploadState.clear();
});

describe('pendingUploadState', () => {
  it('clears the pending upload before notifying its subscribers', () => {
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
    const unsubscribe = vi.fn<() => void>(() => {
      expect(pendingUploadState.getUpload()).toBeUndefined();
    });
    pendingUploadState.setUpload(upload);
    pendingUploadState.setUnsubscribe(unsubscribe);

    pendingUploadState.clear();

    expect(pendingUploadState.getUpload()).toBeUndefined();
    expect(unsubscribe).toHaveBeenCalledOnce();
  });
});
