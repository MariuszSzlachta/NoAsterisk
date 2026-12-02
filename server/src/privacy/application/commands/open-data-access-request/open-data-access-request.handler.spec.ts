import { OpenDataAccessRequestHandler } from '@privacy/application/commands/open-data-access-request';
import { createDataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture';
import { PurgeExpiredDataAccessHandler } from '@privacy/application/commands/purge-expired-data-access';

describe('Privacy case storage commands', () => {
  it('stores intake with the real receipt timestamp and operator audit', async () => {
    const { repository, pending, getRequest } =
      createDataAccessCommandFixture();
    const { receivedAt, scope, channel, subjectRef, requesterRef } =
      pending.record;
    const request = await new OpenDataAccessRequestHandler(repository).execute(
      'operator',
      {
        receivedAt,
        scope,
        channel,
        subjectRef,
        requesterRef,
      },
    );
    expect(request.record).toMatchObject({
      receivedAt,
      state: 'Received',
      version: 1,
    });
    expect(repository.create).toHaveBeenCalledWith(request, {
      action: 'Opened',
      actorRef: 'operator',
      at: request.record.openedAt,
    });
    repository.find.mockResolvedValue(undefined);
    await expect(getRequest.execute(request.record.id)).rejects.toMatchObject({
      code: 'NotFound',
    });
  });

  it('delegates scheduled retention cleanup to storage', async () => {
    const { repository } = createDataAccessCommandFixture();
    await new PurgeExpiredDataAccessHandler(repository).execute();
    expect(repository.purgeExpired).toHaveBeenCalledTimes(1);
  });
});
