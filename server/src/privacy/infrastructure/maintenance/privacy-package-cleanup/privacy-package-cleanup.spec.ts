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

  it('purges expired packages periodically and stops when the app shuts down', async () => {
    jest.useFakeTimers();
    const { repository } = createDataAccessCommandFixture();
    repository.purgeExpired.mockResolvedValue(undefined);
    const cleanup = new PrivacyPackageCleanup(
      new PurgeExpiredDataAccessHandler(repository),
    );
    cleanup.onApplicationBootstrap();
    await jest.advanceTimersByTimeAsync(PRIVACY_CLEANUP_PERIOD_MS);
    cleanup.onApplicationShutdown();
    await jest.advanceTimersByTimeAsync(PRIVACY_CLEANUP_PERIOD_MS);
    expect(repository.purgeExpired).toHaveBeenCalledTimes(1);
  });

  it('records a generic error when a cleanup attempt fails', async () => {
    jest.useFakeTimers();
    const logError = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);
    const { repository } = createDataAccessCommandFixture();
    repository.purgeExpired.mockRejectedValue(
      new Error('Sensitive database detail'),
    );
    const cleanup = new PrivacyPackageCleanup(
      new PurgeExpiredDataAccessHandler(repository),
    );
    cleanup.onApplicationBootstrap();
    await jest.advanceTimersByTimeAsync(PRIVACY_CLEANUP_PERIOD_MS);
    cleanup.onApplicationShutdown();
    expect(logError).toHaveBeenCalledWith('Privacy retention cleanup failed.');
  });
});
