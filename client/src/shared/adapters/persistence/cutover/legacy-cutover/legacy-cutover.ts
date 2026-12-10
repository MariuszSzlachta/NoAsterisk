import { LEGACY_CUTOVER_CONFIG } from '#shared/adapters/persistence/cutover/constants/legacy-cutover-config';
import { deleteDatabase } from '#shared/adapters/persistence/cutover/legacy-cutover/delete-database';
import { getMarkerKey } from '#shared/adapters/persistence/cutover/legacy-cutover/get-marker-key';
import { requireDestructiveAllowlists } from '#shared/adapters/persistence/cutover/legacy-cutover/require-destructive-allowlists';
import type {
  CutoverOptions,
  CutoverResult,
  CutoverStorage,
} from '#shared/adapters/persistence/cutover/legacy-cutover/types';
import { verifyDeleted } from '#shared/adapters/persistence/cutover/legacy-cutover/verify-deleted';
import { legacyCutoverScopePattern } from '#shared/adapters/persistence/cutover/scope';

const performLegacyCutover = async (
  databaseNames: ReadonlyArray<string>,
  storageKeys: ReadonlyArray<string>,
  storage: CutoverStorage = {
    indexedDb: indexedDB,
    localStorage,
    broadcast: (message) => {
      if (typeof BroadcastChannel === 'undefined') {
        return;
      }

      const channel = new BroadcastChannel('budgetflow-encrypted-persistence');
      channel.postMessage({ type: message.type });
      channel.close();
    },
  },
  options: CutoverOptions = {},
): Promise<CutoverResult> => {
  try {
    const scope = options.scope ?? 'default';
    if (!legacyCutoverScopePattern.test(scope)) {
      throw new Error('Legacy cutover scope is invalid');
    }

    const markerKey = getMarkerKey(scope);
    if (
      storage.localStorage.getItem(markerKey) === LEGACY_CUTOVER_CONFIG.marker
    ) {
      return {
        status: 'already-completed',
        deletedDatabases: [],
        deletedStorageKeys: [],
      };
    }

    requireDestructiveAllowlists(options);
    const names = databaseNames.filter(
      (name, index, values) =>
        name.length > 0 && values.indexOf(name) === index,
    );
    const keys = storageKeys.filter(
      (key, index, values) => key.length > 0 && values.indexOf(key) === index,
    );
    if (
      names.some((name) =>
        name.startsWith(LEGACY_CUTOVER_CONFIG.v2DatabaseNamePrefix),
      )
    ) {
      throw new Error('The v2 database is protected from legacy cutover');
    }

    if (
      keys.some(
        (key) =>
          LEGACY_CUTOVER_CONFIG.protectedStorageKeys.some(
            (protectedKey) => protectedKey === key,
          ) ||
          LEGACY_CUTOVER_CONFIG.protectedStorageKeyPrefixes.some((prefix) =>
            key.startsWith(prefix),
          ),
      )
    ) {
      throw new Error('V2 storage metadata is protected from legacy cutover');
    }

    if (
      options.allowlistedDatabaseNames !== undefined &&
      names.some((name) => !options.allowlistedDatabaseNames?.includes(name))
    ) {
      throw new Error('Legacy database is not allowlisted');
    }

    if (
      options.allowlistedStorageKeys !== undefined &&
      keys.some((key) => !options.allowlistedStorageKeys?.includes(key))
    ) {
      throw new Error('Legacy storage key is not allowlisted');
    }

    if (
      [...names, ...keys].some(
        (value) =>
          value.includes('*') || value.includes('?') || value.includes('..'),
      )
    ) {
      throw new Error('Legacy cutover requires exact allowlisted names');
    }

    if (options.dryRun === true) {
      return {
        status: 'dry-run',
        deletedDatabases: names,
        deletedStorageKeys: keys,
      };
    }

    storage.broadcast({ type: 'database-deleting' });
    await Promise.all(
      names.map((name) => deleteDatabase(storage.indexedDb, name)),
    );
    await verifyDeleted(storage.indexedDb, names);
    keys.forEach((key) => {
      storage.localStorage.removeItem(key);
    });
    storage.localStorage.setItem(markerKey, LEGACY_CUTOVER_CONFIG.marker);
    return {
      status: 'completed',
      deletedDatabases: names,
      deletedStorageKeys: keys,
    };
  } catch (error) {
    await options.lockOnFailure?.();
    throw error;
  }
};

export { performLegacyCutover };
