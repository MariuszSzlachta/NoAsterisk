import type { VaultRotationProof } from '@vault-protocol/domain/value-objects/vault-rotation-proof/types';
import type { VaultRotationTranscript } from '@vault-protocol/domain/value-objects/vault-rotation-transcript';

export interface VaultRotationProofFixtures {
  readonly transcript: VaultRotationTranscript;
  readonly proof: VaultRotationProof;
}
