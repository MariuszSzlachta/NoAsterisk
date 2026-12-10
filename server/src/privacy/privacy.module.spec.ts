import { Global, Module, type DynamicModule } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DRIZZLE } from '@shared/infrastructure/database/database.tokens';
import type { DrizzleDatabase } from '@shared/infrastructure/database/database-providers';
import { PrivacyGenerationDatabase } from '@privacy/infrastructure/repositories/privacy-generation-database';
import { PrivacyModule } from '@privacy/privacy.module';
import { createPostgresQueryFixture } from '@privacy/testing/postgres-query-fixture';

@Global()
@Module({})
class PrivacyModuleTestDatabase {
  static register(database: DrizzleDatabase): DynamicModule {
    return {
      module: PrivacyModuleTestDatabase,
      providers: [{ provide: DRIZZLE, useValue: database }],
      exports: [DRIZZLE],
    };
  }
}

describe('PrivacyModule configuration', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('fails closed when the key required to protect copies is absent', async () => {
    const { database } = createPostgresQueryFixture();
    jest.replaceProperty(process, 'env', {
      ...process.env,
      PRIVACY_PACKAGE_KEY: undefined,
      PRIVACY_OPERATOR_IDS: '8c96d9ac-bc2d-4ed1-8c22-eaf61805ca3b',
    });
    const moduleRef = Test.createTestingModule({
      imports: [PrivacyModuleTestDatabase.register(database), PrivacyModule],
    })
      .overrideProvider(PrivacyGenerationDatabase)
      .useValue({ database });
    await expect(moduleRef.compile()).rejects.toThrow(
      'Invalid privacy package key configuration.',
    );
  });
});
