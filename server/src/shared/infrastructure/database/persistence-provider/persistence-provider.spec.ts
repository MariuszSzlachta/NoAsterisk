import { createRepositoryProvider } from '@shared/infrastructure/database/persistence-provider';

describe('createRepositoryProvider', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each(['memory', 'postgres'])(
    'binds the requested token to the %s adapter',
    (mode) => {
      class Postgres {}
      class Memory {}
      const token = Symbol('repository');
      jest.replaceProperty(process, 'env', {
        ...process.env,
        NODE_ENV: 'test',
        PERSISTENCE_MODE: mode,
      });
      expect(createRepositoryProvider(token, Postgres, Memory)).toEqual({
        provide: token,
        useClass: mode === 'postgres' ? Postgres : Memory,
      });
    },
  );
});
