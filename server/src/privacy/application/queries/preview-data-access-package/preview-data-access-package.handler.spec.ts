import { PreviewDataAccessPackageHandler } from '@privacy/application/queries/preview-data-access-package';
import { createDataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture';

describe('PreviewDataAccessPackageHandler', () => {
  it('rejects a stale package even if storage returns it for the requested case', async () => {
    const { repository, protector, pending, getRequest } =
      createDataAccessCommandFixture();
    const handler = new PreviewDataAccessPackageHandler(
      getRequest,
      repository,
      protector,
    );
    const protect = jest.spyOn(protector, 'open');
    repository.findPackage.mockResolvedValue({
      revision: 5,
      encryptedPackage: 'stale',
      expiresAt: new Date('2030-01-01'),
    });
    await expect(handler.execute(pending.record.id, 5)).rejects.toMatchObject({
      code: 'NotFound',
    });
    expect(protect).not.toHaveBeenCalled();
    protect.mockRestore();
  });
});
