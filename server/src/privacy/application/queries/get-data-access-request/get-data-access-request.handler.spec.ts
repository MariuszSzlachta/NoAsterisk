import { createDataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture';

describe('GetDataAccessRequestHandler', () => {
  it('returns the requested case and reports absence without writing', async () => {
    const { repository, pending, getRequest } =
      createDataAccessCommandFixture();
    await expect(getRequest.execute(pending.record.id)).resolves.toBe(pending);
    expect(repository.find).toHaveBeenCalledWith(pending.record.id);
    repository.find.mockResolvedValue(undefined);
    await expect(getRequest.execute('missing-case')).rejects.toMatchObject({
      code: 'NotFound',
    });
    expect(repository.save).not.toHaveBeenCalled();
  });
});
