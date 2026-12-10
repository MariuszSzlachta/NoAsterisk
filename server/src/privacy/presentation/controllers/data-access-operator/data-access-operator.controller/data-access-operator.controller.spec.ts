import { ChangeDeliveryAccessHandler } from '@privacy/application/commands/change-delivery-access';
import { OpenDataAccessRequestHandler } from '@privacy/application/commands/open-data-access-request';
import { PrepareDataAccessPackageHandler } from '@privacy/application/commands/prepare-data-access-package';
import { UpdateDataAccessRequestHandler } from '@privacy/application/commands/update-data-access-request';
import { GetPackageGenerationStatusHandler } from '@privacy/application/queries/get-package-generation-status';
import { PreviewDataAccessPackageHandler } from '@privacy/application/queries/preview-data-access-package';
import { ReadRetainedSubjectHandler } from '@privacy/application/queries/read-retained-subject';
import { ReadVerifiedSubjectHandler } from '@privacy/application/queries/read-verified-subject';
import { RetainVerifiedSubjectHandler } from '@privacy/application/queries/retain-verified-subject';
import type { PackageGenerationLockPort } from '@privacy/domain/ports/package-generation-lock';
import { createDataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture';
import { DataAccessOperatorController } from '@privacy/presentation/controllers/data-access-operator';

describe('DataAccessOperatorController', () => {
  it('maps a stored request and its deadlines for the operator view', async (): Promise<void> => {
    const { pending, repository, protector, getRequest } =
      createDataAccessCommandFixture();
    const history = new ReadRetainedSubjectHandler(repository, protector);
    const readSubject = new ReadVerifiedSubjectHandler(history, {
      read: async (): Promise<readonly []> => [],
    });
    const retainSubject = new RetainVerifiedSubjectHandler(
      readSubject,
      protector,
    );
    const generation: PackageGenerationLockPort = {
      isActive: async (): Promise<boolean> => false,
      run: async <TResult extends object>(
        _caseId: string,
        _version: number,
        generate: () => Promise<TResult>,
      ): Promise<TResult | undefined> => generate(),
    };
    const controller = new DataAccessOperatorController(
      new OpenDataAccessRequestHandler(repository),
      getRequest,
      new UpdateDataAccessRequestHandler(getRequest, retainSubject, repository),
      new PrepareDataAccessPackageHandler(
        getRequest,
        readSubject,
        repository,
        protector,
        generation,
      ),
      new GetPackageGenerationStatusHandler(getRequest, generation, repository),
      new PreviewDataAccessPackageHandler(getRequest, repository, protector),
      new ChangeDeliveryAccessHandler(getRequest, repository, protector),
    );

    await expect(controller.find(pending.record.id)).resolves.toMatchObject({
      id: pending.record.id,
      state: 'Collection',
      originalDeadline: '2026-02-28',
      deadline: '2026-02-28',
    });
    expect(repository.find).toHaveBeenCalledWith(pending.record.id);
  });
});
