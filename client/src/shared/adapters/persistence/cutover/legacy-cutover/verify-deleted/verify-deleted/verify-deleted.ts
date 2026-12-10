import type { LegacyDatabaseFactory } from '#shared/adapters/persistence/cutover/legacy-cutover/types';

export const verifyDeleted = async (
  factory: LegacyDatabaseFactory,
  names: ReadonlyArray<string>,
): Promise<void> => {
  if (typeof factory.databases !== 'function') {
    return;
  }

  const remaining = (await factory.databases())
    .map((database) => database.name)
    .filter(
      (name): name is string => name !== undefined && names.includes(name),
    );
  if (remaining.length > 0) {
    throw new Error('Legacy database deletion could not be verified');
  }
};
