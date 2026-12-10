import type { VaultRotationTranscriptSnapshot } from '@vault-protocol/domain/value-objects/vault-rotation-transcript/types';

export interface VaultRotationTranscriptFixtures {
  readonly snapshot: VaultRotationTranscriptSnapshot;
  readonly invalidSnapshots: readonly VaultRotationTranscriptSnapshot[];
}
