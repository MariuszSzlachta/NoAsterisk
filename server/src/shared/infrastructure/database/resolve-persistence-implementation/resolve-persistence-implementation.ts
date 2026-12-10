import type { Type } from '@nestjs/common';

export const resolvePersistenceImplementation = (
  PostgresImpl: Type,
  InMemoryImpl: Type,
): Type => {
  const mode = process.env.PERSISTENCE_MODE;
  if (process.env.NODE_ENV === 'production' && mode !== 'postgres') {
    throw new Error('Production persistence must use postgres');
  }

  return mode === 'postgres' ? PostgresImpl : InMemoryImpl;
};
