import {
  Injectable,
  Logger,
  type OnApplicationBootstrap,
  type OnApplicationShutdown,
} from '@nestjs/common';
import { PurgeExpiredDataAccessHandler } from '@privacy/application/commands/purge-expired-data-access';
import { PRIVACY_CLEANUP_PERIOD_MS } from '@privacy/infrastructure/constants/privacy-cleanup-period';

@Injectable()
export class PrivacyPackageCleanup
  implements OnApplicationBootstrap, OnApplicationShutdown
{
  private timer?: ReturnType<typeof setInterval>;
  private readonly logger = new Logger(PrivacyPackageCleanup.name);

  constructor(private readonly purge: PurgeExpiredDataAccessHandler) {}

  onApplicationBootstrap(): void {
    this.timer = setInterval(() => {
      void this.purge.execute().catch(() => {
        this.logger.error('Privacy retention cleanup failed.');
      });
    }, PRIVACY_CLEANUP_PERIOD_MS).unref();
  }

  onApplicationShutdown(): void {
    clearInterval(this.timer);
  }
}
