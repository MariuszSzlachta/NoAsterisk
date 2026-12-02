import { ChangeDeliveryAccessHandler } from '@privacy/application/commands/change-delivery-access';
import { createDataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture';

describe('ChangeDeliveryAccessHandler', () => {
  it('refuses to issue credentials before approval and leaves storage unchanged', async () => {
    const { repository, getRequest, protector, pending } =
      createDataAccessCommandFixture();
    const handler = new ChangeDeliveryAccessHandler(
      getRequest,
      repository,
      protector,
    );
    const { id, version } = pending.record;
    await expect(
      handler.execute('operator', id, version, {
        kind: 'Grant',
        idempotencyKey: 'key',
      }),
    ).rejects.toMatchObject({ code: 'Conflict' });
    expect(repository.save).not.toHaveBeenCalled();
    expect(repository.findReceipt).not.toHaveBeenCalled();
  });
});
