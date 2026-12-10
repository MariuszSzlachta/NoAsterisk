import { SYNC_METADATA_KEY_PREFIX } from '#shared/adapters/persistence/sync-metadata/constants/key-prefix';

export const getSyncMetadataStorageKey = (namespace: string): string =>
  `${SYNC_METADATA_KEY_PREFIX}:${namespace}`;
