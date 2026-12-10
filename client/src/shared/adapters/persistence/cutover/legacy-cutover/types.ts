export interface LegacyDeletionRequest {
  readonly error?: DOMException | null;
  readonly addEventListener: (
    type: 'success' | 'error' | 'blocked',
    listener: (event: Event) => void,
  ) => void;
}

export interface LegacyDatabaseFactory {
  readonly deleteDatabase: (name: string) => LegacyDeletionRequest;
  readonly databases?: () => Promise<ReadonlyArray<IDBDatabaseInfo>>;
}

export interface CutoverStorage {
  readonly indexedDb: LegacyDatabaseFactory;
  readonly localStorage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
  readonly broadcast: (message: { readonly type: 'database-deleting' }) => void;
}

export interface CutoverResult {
  readonly status: 'completed' | 'already-completed' | 'dry-run';
  readonly deletedDatabases: ReadonlyArray<string>;
  readonly deletedStorageKeys: ReadonlyArray<string>;
}

export interface CutoverOptions {
  readonly scope?: string;
  readonly allowlistedDatabaseNames?: ReadonlyArray<string>;
  readonly allowlistedStorageKeys?: ReadonlyArray<string>;
  readonly dryRun?: boolean;
  /**
   * The caller must keep the application locked while the destructive
   * operation is in flight and on any failure. Cutover deliberately does
   * not own the vault session, so this hook is the narrow coordination
   * boundary between storage cleanup and the session lifecycle.
   */
  readonly lockOnFailure?: () => void | Promise<void>;
}
