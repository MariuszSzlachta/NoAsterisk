import { DATABASE_LOCK_NAME } from '#shared/adapters/persistence/session/database-lock/database-lock-name';

/**
 * Serializes persistence critical sections across tabs with Web Locks, falling
 * back to a promise tail when the browser does not expose that API.
 */
export const createDatabaseLock = (): (<TResult>(
  task: () => Promise<TResult>,
) => Promise<TResult>) => {
  let localLockTail: Promise<void> = Promise.resolve();

  return async <TResult>(task: () => Promise<TResult>): Promise<TResult> => {
    if (typeof navigator !== 'undefined' && 'locks' in navigator) {
      return navigator.locks.request(
        DATABASE_LOCK_NAME,
        { mode: 'exclusive' },
        task,
      );
    }

    const currentTask = localLockTail.then(task, task);
    localLockTail = currentTask.then(
      () => undefined,
      () => undefined,
    );
    return currentTask;
  };
};
