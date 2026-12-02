import { MODULE_METADATA } from '@nestjs/common/constants';

describe('Privacy data access activation', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each([
    { mode: 'memory', enabled: 'true', usesPostgres: false },
    { mode: 'postgres', enabled: 'false', usesPostgres: true },
  ])(
    'keeps privacy disabled with $mode persistence and flag $enabled',
    async ({ mode, enabled, usesPostgres }) => {
      jest.replaceProperty(process, 'env', {
        ...process.env,
        PERSISTENCE_MODE: mode,
        PRIVACY_DATA_ACCESS_ENABLED: enabled,
      });
      await jest.isolateModulesAsync(async () => {
        const { AppModule } = await import('@server/app.module');
        const { PrivacyModule } = await import('@privacy/privacy.module');
        const { DatabaseModule } =
          await import('@shared/infrastructure/database/database.module');
        const imports: unknown = Reflect.getMetadata(
          MODULE_METADATA.IMPORTS,
          AppModule,
        );
        expect(imports).not.toContain(PrivacyModule);
        expect(imports).toEqual(
          usesPostgres
            ? expect.arrayContaining([DatabaseModule])
            : expect.not.arrayContaining([DatabaseModule]),
        );
      });
    },
  );
});
