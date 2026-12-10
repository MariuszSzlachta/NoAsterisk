import type { CutoverOptions } from '#shared/adapters/persistence/cutover/legacy-cutover/types';

export const requireDestructiveAllowlists = (options: CutoverOptions): void => {
  if (
    options.dryRun !== true &&
    (options.allowlistedDatabaseNames === undefined ||
      options.allowlistedStorageKeys === undefined)
  ) {
    throw new Error(
      'Legacy cutover requires explicit database and storage allowlists',
    );
  }
};
