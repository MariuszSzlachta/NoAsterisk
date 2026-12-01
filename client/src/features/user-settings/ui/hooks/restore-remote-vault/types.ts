import type {
  VaultCheckpointRequest,
  VaultCheckpointResponse,
} from '#features/user-settings/model/vault-checkpoint-qr';
import type { VaultRestoreScope } from '#features/user-settings/ui/hooks/capture-vault-restore-scope/types';

export interface VaultCheckpointRestore {
  readonly request: VaultCheckpointRequest;
  readonly response: VaultCheckpointResponse;
  readonly scope: VaultRestoreScope;
  readonly preservedLocalChanges: boolean;
}
