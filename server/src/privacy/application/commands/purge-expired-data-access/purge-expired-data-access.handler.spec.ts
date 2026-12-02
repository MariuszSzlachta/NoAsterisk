import { PurgeExpiredDataAccessHandler } from '@privacy/application/commands/purge-expired-data-access';
import { createDataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture';

describe('PurgeExpiredDataAccessHandler', () => {
  it('propagates a storage failure so the scheduler can report it', async () => {
    const { repository } = createDataAccessCommandFixture();
    const failure = new Error('test storage unavailable');
    repository.purgeExpired.mockRejectedValue(failure);
    await expect(
      new PurgeExpiredDataAccessHandler(repository).execute(),
    ).rejects.toBe(failure);
  });
});
