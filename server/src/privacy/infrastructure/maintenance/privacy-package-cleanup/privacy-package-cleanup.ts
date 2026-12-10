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
  private readonly timers = new Set<ReturnType<typeof setInterval>>();
  private readonly logger = new Logger(PrivacyPackageCleanup.name);

  constructor(private readonly purge: PurgeExpiredDataAccessHandler) {}

  onApplicationBootstrap(): void {
    // Keep the handle so application shutdown can stop this scheduled effect.
    const timer = setInterval(() => {
      void this.purge.execute().catch(() => {
        this.logger.error('Privacy retention cleanup failed.');
      });
    }, PRIVACY_CLEANUP_PERIOD_MS).unref();
    this.timers.add(timer);
  }

  onApplicationShutdown(): void {
    this.timers.forEach((timer) => {
      clearInterval(timer);
    });
    this.timers.clear();
  }
}
