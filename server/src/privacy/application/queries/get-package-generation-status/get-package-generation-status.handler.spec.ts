import { GetPackageGenerationStatusHandler } from '@privacy/application/queries/get-package-generation-status';
import { createDataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture';

describe('GetPackageGenerationStatusHandler', () => {
  it('distinguishes an active generation, no attempt and a completed revision without writing', async () => {
    const { pending, getRequest, repository } =
      createDataAccessCommandFixture();
    const { id, version } = pending.record;
    const available = new GetPackageGenerationStatusHandler(
      getRequest,
      { run: (_id, _version, read) => read(), isActive: async () => false },
      repository,
    );
    const busy = new GetPackageGenerationStatusHandler(
      getRequest,
      { run: async () => undefined, isActive: async () => true },
      repository,
    );
    await expect(busy.execute(id, version)).resolves.toEqual({
      status: 'Preparing',
      version,
    });
    await expect(available.execute(id, version)).resolves.toEqual({
      status: 'NotStarted',
      version,
    });
    repository.findGenerationReceipt.mockResolvedValue({
      at: pending.record.openedAt,
      action: 'PreparePackage',
      generationVersion: version,
      packageRevision: 10,
    });
    await expect(available.execute(id, version)).resolves.toEqual({
      status: 'Ready',
      version,
      revision: 10,
    });
    expect(repository.save).not.toHaveBeenCalled();
    repository.find.mockResolvedValue(undefined);
    await expect(available.execute(id, version)).rejects.toMatchObject({
      code: 'NotFound',
    });
  });
});
