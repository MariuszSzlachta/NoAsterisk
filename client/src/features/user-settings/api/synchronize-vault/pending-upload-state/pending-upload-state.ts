import type { PendingUpload } from '#features/user-settings/api/synchronize-vault/types';

interface PendingUploadState {
  readonly getUpload: () => PendingUpload | undefined;
  readonly setUpload: (upload: PendingUpload | undefined) => void;
  readonly setUnsubscribe: (unsubscribe: (() => void) | undefined) => void;
  readonly clear: () => void;
}

export const pendingUploadState = (() => {
  // This state and its subscriptions are shared by concurrent sync calls.
  let pendingUpload: PendingUpload | undefined;
  let unsubscribePendingUpload: (() => void) | undefined;

  return {
    getUpload: (): PendingUpload | undefined => pendingUpload,
    setUpload: (upload: PendingUpload | undefined): void => {
      pendingUpload = upload;
    },
    setUnsubscribe: (unsubscribe: (() => void) | undefined): void => {
      unsubscribePendingUpload = unsubscribe;
    },
    clear: (): void => {
      pendingUpload = undefined;
      unsubscribePendingUpload?.();
      unsubscribePendingUpload = undefined;
    },
  } satisfies PendingUploadState;
})();
