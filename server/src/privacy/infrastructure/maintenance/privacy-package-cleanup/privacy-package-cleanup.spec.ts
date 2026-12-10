import { Logger } from '@nestjs/common';
import { PurgeExpiredDataAccessHandler } from '@privacy/application/commands/purge-expired-data-access';
import { PrivacyPackageCleanup } from '@privacy/infrastructure/maintenance/privacy-package-cleanup';
import { PRIVACY_CLEANUP_PERIOD_MS } from '@privacy/infrastructure/constants/privacy-cleanup-period';
import { createDataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture';

describe('PrivacyPackageCleanup', () => {
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('purges at startup, repeats periodically and stops on shutdown', async () => {
    jest.useFakeTimers();
    const { repository } = createDataAccessCommandFixture();
    repository.purgeExpired.mockResolvedValue(undefined);
    const cleanup = new PrivacyPackageCleanup(
      new PurgeExpiredDataAccessHandler(repository),
    );
    await cleanup.onApplicationBootstrap();
    expect(repository.purgeExpired).toHaveBeenCalledTimes(1);
    await jest.advanceTimersByTimeAsync(PRIVACY_CLEANUP_PERIOD_MS - 1);
    expect(repository.purgeExpired).toHaveBeenCalledTimes(1);
    await jest.advanceTimersByTimeAsync(1);
    expect(repository.purgeExpired).toHaveBeenCalledTimes(2);
    cleanup.onApplicationShutdown();
    await jest.advanceTimersByTimeAsync(PRIVACY_CLEANUP_PERIOD_MS);
    expect(repository.purgeExpired).toHaveBeenCalledTimes(2);
  });

  it('logs a generic startup error and retries at the next interval', async () => {
    jest.useFakeTimers();
    const logError = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);
    const { repository } = createDataAccessCommandFixture();
    repository.purgeExpired
      .mockRejectedValueOnce(new Error('Sensitive database detail'))
      .mockResolvedValue(undefined);
    const cleanup = new PrivacyPackageCleanup(
      new PurgeExpiredDataAccessHandler(repository),
    );
    await cleanup.onApplicationBootstrap();
    expect(repository.purgeExpired).toHaveBeenCalledTimes(1);
    expect(logError).toHaveBeenCalledTimes(1);
    expect(logError).toHaveBeenCalledWith('Privacy retention cleanup failed.');
    await jest.advanceTimersByTimeAsync(PRIVACY_CLEANUP_PERIOD_MS);
    cleanup.onApplicationShutdown();
    expect(repository.purgeExpired).toHaveBeenCalledTimes(2);
    expect(logError).toHaveBeenCalledTimes(1);
  });
});
