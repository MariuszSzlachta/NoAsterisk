import { resolvePersistenceImplementation } from '@shared/infrastructure/database/resolve-persistence-implementation';

describe('resolvePersistenceImplementation', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each([
    { environment: 'test', mode: undefined, postgres: false },
    { environment: 'test', mode: 'memory', postgres: false },
    { environment: 'test', mode: 'postgres', postgres: true },
    { environment: 'production', mode: 'postgres', postgres: true },
  ])(
    'selects persistence for $environment / $mode',
    ({ environment, mode, postgres }) => {
      class Postgres {}
      class Memory {}
      jest.replaceProperty(process, 'env', {
        ...process.env,
        NODE_ENV: environment,
        PERSISTENCE_MODE: mode,
      });
      expect(resolvePersistenceImplementation(Postgres, Memory)).toBe(
        postgres ? Postgres : Memory,
      );
    },
  );

  it.each([undefined, 'memory'])(
    'rejects production persistence %s',
    (mode) => {
      class Postgres {}
      class Memory {}
      jest.replaceProperty(process, 'env', {
        ...process.env,
        NODE_ENV: 'production',
        PERSISTENCE_MODE: mode,
      });
      expect(() => resolvePersistenceImplementation(Postgres, Memory)).toThrow(
        'Production persistence must use postgres',
      );
    },
  );
});
