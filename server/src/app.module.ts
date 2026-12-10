import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { DatabaseModule } from '@shared/infrastructure/database/database.module';
import { AuthModule } from '@auth/auth.module';
import { UserSettingsModule } from '@user-settings/user-settings.module';
import { InviteCodesModule } from '@invite-codes/invite-codes.module';
import { DictionariesModule } from '@dictionaries/dictionaries.module';
import { JwtAuthGuard } from '@auth/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '@auth/presentation/guards/roles.guard';
import { THROTTLE_DEFAULT } from '@shared/presentation/throttle.constants';
import { RootEndpointModule } from '@server/app/app.module';
import { PrivacyModule } from '@privacy/privacy.module';
import { VaultProtocolModule } from '@vault-protocol/vault-protocol.module';

@Module({
  imports: [
    ...(process.env.PERSISTENCE_MODE === 'postgres' ? [DatabaseModule] : []),
    ThrottlerModule.forRoot([THROTTLE_DEFAULT]),
    AuthModule,
    InviteCodesModule,
    UserSettingsModule,
    DictionariesModule,
    VaultProtocolModule,
    ...(process.env.PERSISTENCE_MODE === 'postgres' &&
    process.env.PRIVACY_DATA_ACCESS_ENABLED === 'true'
      ? [PrivacyModule]
      : []),
    RootEndpointModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
