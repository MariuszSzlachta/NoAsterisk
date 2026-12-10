import type { Provider, Type } from '@nestjs/common';
import { resolvePersistenceImplementation } from '@shared/infrastructure/database/resolve-persistence-implementation';

export const createRepositoryProvider = (
  token: symbol,
  PostgresImpl: Type,
  InMemoryImpl: Type,
): Provider => ({
  provide: token,
  useClass: resolvePersistenceImplementation(PostgresImpl, InMemoryImpl),
});
