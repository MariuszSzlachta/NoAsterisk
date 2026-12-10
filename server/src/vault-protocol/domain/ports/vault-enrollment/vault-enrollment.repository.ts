import type {
  EnrollmentPreparation,
  VaultEnrollmentConfirmation,
  VaultEnrollmentRequest,
} from '@vault-protocol/domain/ports/vault-enrollment/types';

export interface VaultEnrollmentRepository {
  prepare(
    userId: string,
    workspaceId: string,
    deviceId: string,
    vaultId?: string,
  ): Promise<EnrollmentPreparation>;
  finalize(request: VaultEnrollmentRequest): Promise<void>;
  confirm(request: VaultEnrollmentConfirmation): Promise<void>;
}
