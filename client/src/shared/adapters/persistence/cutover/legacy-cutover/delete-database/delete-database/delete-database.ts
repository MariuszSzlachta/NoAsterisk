import type { LegacyDatabaseFactory } from '#shared/adapters/persistence/cutover/legacy-cutover/types';

export const deleteDatabase = (
  factory: LegacyDatabaseFactory,
  name: string,
): Promise<void> =>
  new Promise((resolve, reject) => {
    const request = factory.deleteDatabase(name);
    const handleSuccess = (): void => {
      resolve();
    };
    const handleError = (): void => {
      reject(request.error ?? new Error('Legacy database deletion failed'));
    };
    const handleBlocked = (): void => {
      reject(new Error('Legacy database is still open'));
    };

    request.addEventListener('success', handleSuccess);
    request.addEventListener('error', handleError);
    request.addEventListener('blocked', handleBlocked);
  });
