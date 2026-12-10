import type {
  VaultCheckpointRequest,
  VaultCheckpointResponse,
} from '#features/user-settings/model/vault-checkpoint-qr';
import type { VaultRestoreScope } from '#features/user-settings/ui/hooks/capture-vault-restore-scope/types';

export interface CheckpointCode {
  readonly text: string;
  readonly imageUrl: string;
}

export interface CheckpointRequestView {
  readonly request: VaultCheckpointRequest;
  readonly scope: VaultRestoreScope;
  readonly code: CheckpointCode;
  readonly isDirty: boolean;
}

export type VaultCheckpointPhase =
  | { readonly kind: 'idle' | 'generating' | 'sharing' | 'restoring' }
  | { readonly kind: 'request'; readonly pending: CheckpointRequestView }
  | { readonly kind: 'shared'; readonly code: CheckpointCode }
  | {
      readonly kind: 'review';
      readonly pending: CheckpointRequestView;
      readonly response: VaultCheckpointResponse;
      readonly exported: boolean;
    };

export interface VaultCheckpointRecoveryActions {
  readonly phase: VaultCheckpointPhase;
  readonly error: 'failed' | 'expired' | undefined;
  readonly startRecovery: () => void;
  readonly startSharing: () => void;
  readonly submitCode: (text: string) => void;
  readonly exportLocalChanges: () => void;
  readonly restore: () => void;
  readonly cancel: () => void;
}

export interface VaultCheckpointOperation {
  readonly assertCurrent: () => void;
  readonly timer: ReturnType<typeof setTimeout>;
}
