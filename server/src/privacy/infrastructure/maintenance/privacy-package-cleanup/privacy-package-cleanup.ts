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

  async onApplicationBootstrap(): Promise<void> {
    const purgeExpired = (): Promise<void> =>
      this.purge.execute().catch(() => {
        this.logger.error('Privacy retention cleanup failed.');
      });

    await purgeExpired();

    const timer = setInterval(() => {
      void purgeExpired();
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
