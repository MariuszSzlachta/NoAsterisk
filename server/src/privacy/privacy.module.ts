import { GetPackageGenerationStatusHandler } from '@privacy/application/queries/get-package-generation-status';
import { Module } from '@nestjs/common';
import { AuthModule } from '@auth/auth.module';
import {
  USER_REPOSITORY,
  type UserRepository,
} from '@auth/domain/ports/user.repository';
import { VaultProtocolModule } from '@vault-protocol/vault-protocol.module';
import { VAULT_DEVICE_REPOSITORY } from '@vault-protocol/domain/ports/vault-device.token';
import type { VaultDeviceRepository } from '@vault-protocol/domain/ports/vault-device.repository';
import { DRIZZLE } from '@shared/infrastructure/database/database.tokens';
import type { DrizzleDatabase } from '@shared/infrastructure/database/database.providers';
import { PACKAGE_GENERATION_LOCK } from '@privacy/domain/ports/package-generation-lock';
import { PrivacyGenerationDatabase } from '@privacy/infrastructure/repositories/privacy-generation-database';
import { PostgresPackageGenerationLock } from '@privacy/infrastructure/repositories/postgres-package-generation-lock';
import { DATA_ACCESS_PACKAGE_PROTECTOR } from '@privacy/domain/ports/data-access-package-protector';
import { DATA_ACCESS_REQUEST_REPOSITORY } from '@privacy/domain/ports/data-access-request-repository';
import { SUBJECT_DATA_REPOSITORY } from '@privacy/domain/ports/subject-data-repository';
import { PRIVACY_OPERATORS } from '@privacy/application/constants/privacy-operators';
import { ChangeDeliveryAccessHandler } from '@privacy/application/commands/change-delivery-access';
import { OpenDataAccessRequestHandler } from '@privacy/application/commands/open-data-access-request';
import { PrepareDataAccessPackageHandler } from '@privacy/application/commands/prepare-data-access-package';
import { PurgeExpiredDataAccessHandler } from '@privacy/application/commands/purge-expired-data-access';
import { RedeemDataAccessPackageHandler } from '@privacy/application/commands/redeem-data-access-package';
import { UpdateDataAccessRequestHandler } from '@privacy/application/commands/update-data-access-request';
import { GetDataAccessRequestHandler } from '@privacy/application/queries/get-data-access-request';
import { PreviewDataAccessPackageHandler } from '@privacy/application/queries/preview-data-access-package';
import { ReadRetainedSubjectHandler } from '@privacy/application/queries/read-retained-subject';
import { RetainVerifiedSubjectHandler } from '@privacy/application/queries/retain-verified-subject';
import { ReadVerifiedSubjectHandler } from '@privacy/application/queries/read-verified-subject';
import { DataAccessPackageProtector } from '@privacy/infrastructure/adapters/data-access-package-protector';
import { readPrivacyOperators } from '@privacy/infrastructure/configuration/read-privacy-operators';
import { PrivacyPackageCleanup } from '@privacy/infrastructure/maintenance/privacy-package-cleanup';
import { PostgresSubjectDataRepository } from '@privacy/infrastructure/repositories/postgres-subject-data';
import { PostgresDataAccessRequestRepository } from '@privacy/infrastructure/repositories/postgres-data-access-request';
import { DataAccessDeliveryController } from '@privacy/presentation/controllers/data-access-delivery';
import { DataAccessOperatorController } from '@privacy/presentation/controllers/data-access-operator';
import { PrivacyOperatorGuard } from '@privacy/presentation/guards/privacy-operator';

@Module({
  imports: [AuthModule, VaultProtocolModule],
  controllers: [DataAccessDeliveryController, DataAccessOperatorController],
  providers: [
    ChangeDeliveryAccessHandler,
    OpenDataAccessRequestHandler,
    PrepareDataAccessPackageHandler,
    PurgeExpiredDataAccessHandler,
    RedeemDataAccessPackageHandler,
    UpdateDataAccessRequestHandler,
    GetDataAccessRequestHandler,
    PreviewDataAccessPackageHandler,
    GetPackageGenerationStatusHandler,
    ReadVerifiedSubjectHandler,
    ReadRetainedSubjectHandler,
    RetainVerifiedSubjectHandler,
    PrivacyOperatorGuard,
    PrivacyPackageCleanup,
    PrivacyGenerationDatabase,
    {
      provide: PACKAGE_GENERATION_LOCK,
      useClass: PostgresPackageGenerationLock,
    },
    {
      provide: DATA_ACCESS_REQUEST_REPOSITORY,
      useClass: PostgresDataAccessRequestRepository,
    },
    {
      provide: DATA_ACCESS_PACKAGE_PROTECTOR,
      useFactory: () =>
        new DataAccessPackageProtector(process.env.PRIVACY_PACKAGE_KEY ?? ''),
    },
    {
      provide: PRIVACY_OPERATORS,
      useFactory: () => readPrivacyOperators(process.env.PRIVACY_OPERATOR_IDS),
    },
    {
      provide: SUBJECT_DATA_REPOSITORY,
      useFactory: (
        db: DrizzleDatabase,
        accounts: UserRepository,
        devices: VaultDeviceRepository,
      ) => new PostgresSubjectDataRepository(db, accounts, devices),
      inject: [DRIZZLE, USER_REPOSITORY, VAULT_DEVICE_REPOSITORY],
    },
  ],
})
export class PrivacyModule {}
