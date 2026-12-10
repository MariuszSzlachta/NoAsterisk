import { Inject, Injectable } from '@nestjs/common';
import {
  DATA_ACCESS_REQUEST_REPOSITORY,
  type DataAccessRequestRepositoryPort,
} from '@privacy/domain/ports/data-access-request-repository';
import {
  DATA_ACCESS_PACKAGE_PROTECTOR,
  type DataAccessPackageProtectorPort,
} from '@privacy/domain/ports/data-access-package-protector';
import { GetDataAccessRequestHandler } from '@privacy/application/queries/get-data-access-request';
import { PrivacyWorkflowError } from '@privacy/application/errors/privacy-workflow-error';
import { packageEncryptionContext } from '@privacy/application/policies/package-encryption-context';

@Injectable()
export class PreviewDataAccessPackageHandler {
  constructor(
    private readonly getRequest: GetDataAccessRequestHandler,
    @Inject(DATA_ACCESS_REQUEST_REPOSITORY)
    private readonly cases: DataAccessRequestRepositoryPort,
    @Inject(DATA_ACCESS_PACKAGE_PROTECTOR)
    private readonly protector: DataAccessPackageProtectorPort,
  ) {}

  async execute(id: string, revision: number): Promise<string> {
    const request = await this.getRequest.execute(id);
    const stored = await this.cases.findPackage(id);
    const isCurrentRevision = request.record.draft?.revision === revision;
    if (stored?.revision !== revision || !isCurrentRevision) {
      throw new PrivacyWorkflowError('NotFound');
    }

    return this.protector.open(
      stored.encryptedPackage,
      packageEncryptionContext(id, revision),
    );
  }
}
