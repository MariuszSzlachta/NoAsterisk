import { MODULE_METADATA } from '@nestjs/common/constants';

describe('Privacy data access activation', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('keeps privacy disabled with memory persistence and the flag enabled', async () => {
    jest.replaceProperty(process, 'env', {
      ...process.env,
      PERSISTENCE_MODE: 'memory',
      PRIVACY_DATA_ACCESS_ENABLED: 'true',
    });
    await jest.isolateModulesAsync(async () => {
      const { AppModule } = await import('@server/app.module');
      const { PrivacyModule } = await import('@privacy/privacy.module');
      const { DatabaseModule } =
        await import('@shared/infrastructure/database/database.module');
      expect(
        Reflect.getMetadata(MODULE_METADATA.IMPORTS, AppModule),
      ).not.toContain(PrivacyModule);
      expect(
        Reflect.getMetadata(MODULE_METADATA.IMPORTS, AppModule),
      ).not.toContain(DatabaseModule);
    });
  });

  it('keeps privacy disabled with postgres persistence and the flag disabled', async () => {
    jest.replaceProperty(process, 'env', {
      ...process.env,
      PERSISTENCE_MODE: 'postgres',
      PRIVACY_DATA_ACCESS_ENABLED: 'false',
    });
    await jest.isolateModulesAsync(async () => {
      const { AppModule } = await import('@server/app.module');
      const { PrivacyModule } = await import('@privacy/privacy.module');
      const { DatabaseModule } =
        await import('@shared/infrastructure/database/database.module');
      expect(
        Reflect.getMetadata(MODULE_METADATA.IMPORTS, AppModule),
      ).not.toContain(PrivacyModule);
      expect(Reflect.getMetadata(MODULE_METADATA.IMPORTS, AppModule)).toContain(
        DatabaseModule,
      );
    });
  });
});
