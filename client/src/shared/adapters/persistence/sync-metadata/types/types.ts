export interface PersistenceSyncMetadata {
  readonly observedRevision: number | undefined;
  readonly lastSuccessfulSyncRevision: number | undefined;
  readonly lastSuccessfulSyncAt: string | undefined;
  readonly isDirty: boolean;
  readonly mutationVersion: number;
  readonly highWaterEnvelopeHash?: string;
}

export interface PersistenceSyncMetadataService {
  readonly setNamespace: (namespace: string) => void;
  readonly get: () => PersistenceSyncMetadata;
  readonly subscribe: (listener: () => void) => () => void;
  readonly markDirty: () => void;
  readonly markSynced: (
    revision: number,
    syncedAt: string,
    envelopeHash?: string,
    coveredMutationVersion?: number,
  ) => void;
  readonly rememberRevision: (revision: number, envelopeHash?: string) => void;
  readonly resetForRotation: () => void;
}
