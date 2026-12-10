import type { PersistenceSessionSnapshot } from '#shared/adapters/persistence/session/session-types/types';

export const INITIAL_PERSISTENCE_SNAPSHOT: PersistenceSessionSnapshot = {
  status: 'locked',
  error: undefined,
  warning: undefined,
  storage: 'unknown',
};
