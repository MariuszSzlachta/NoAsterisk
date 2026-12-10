import type {
  RotateVaultRequest,
  RotateVaultResult,
} from '@vault-protocol/domain/ports/vault-rotation/types';

export interface VaultRotationRepository {
  rotate(request: RotateVaultRequest): Promise<RotateVaultResult>;
}
