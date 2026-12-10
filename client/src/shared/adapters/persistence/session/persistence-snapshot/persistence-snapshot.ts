import { createStore } from 'zustand/vanilla';

import {
  INITIAL_PERSISTENCE_SNAPSHOT,
  type PersistenceSessionSnapshot,
} from '#shared/adapters/persistence/session/session-types';

export const createPersistenceSnapshot = (): {
  readonly getSnapshot: () => PersistenceSessionSnapshot;
  readonly setSnapshot: (update: Partial<PersistenceSessionSnapshot>) => void;
  readonly subscribe: (listener: () => void) => () => void;
} => {
  const store = createStore<PersistenceSessionSnapshot>()(
    () => INITIAL_PERSISTENCE_SNAPSHOT,
  );

  const getSnapshot = (): PersistenceSessionSnapshot => store.getState();

  const setSnapshot = (update: Partial<PersistenceSessionSnapshot>): void => {
    store.setState(update);
  };

  const subscribe = (listener: () => void): (() => void) =>
    store.subscribe(() => {
      listener();
    });

  return { getSnapshot, setSnapshot, subscribe };
};
