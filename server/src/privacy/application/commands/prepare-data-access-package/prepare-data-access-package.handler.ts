import { Inject, Injectable } from '@nestjs/common';
import {
  DATA_ACCESS_REQUEST_REPOSITORY,
  type DataAccessRequestRepositoryPort,
} from '@privacy/domain/ports/data-access-request-repository';
import {
  DATA_ACCESS_PACKAGE_PROTECTOR,
  type DataAccessPackageProtectorPort,
} from '@privacy/domain/ports/data-access-package-protector';
import {
  PACKAGE_GENERATION_LOCK,
  type PackageGenerationLockPort,
} from '@privacy/domain/ports/package-generation-lock';
import { GetDataAccessRequestHandler } from '@privacy/application/queries/get-data-access-request';
import { ReadVerifiedSubjectHandler } from '@privacy/application/queries/read-verified-subject';
import { prepareDataAccessPackage } from '@privacy/application/commands/prepare-data-access-package/prepare-data-access-package';
import type {
  PrepareDataAccessPackageCommand,
  PrepareDataAccessPackageResult,
} from '@privacy/application/commands/prepare-data-access-package/types';

@Injectable()
export class PrepareDataAccessPackageHandler {
  constructor(
    private readonly getRequest: GetDataAccessRequestHandler,
    private readonly readSubject: ReadVerifiedSubjectHandler,
    @Inject(DATA_ACCESS_REQUEST_REPOSITORY)
    private readonly cases: DataAccessRequestRepositoryPort,
    @Inject(DATA_ACCESS_PACKAGE_PROTECTOR)
    private readonly protector: DataAccessPackageProtectorPort,
    @Inject(PACKAGE_GENERATION_LOCK)
    private readonly generation: PackageGenerationLockPort,
  ) {}

  async execute(
    command: PrepareDataAccessPackageCommand,
  ): Promise<PrepareDataAccessPackageResult> {
    const result = await this.generation.run(
      command.id,
      command.expectedVersion,
      () =>
        prepareDataAccessPackage({
          command,
          getRequest: this.getRequest,
          readSubject: this.readSubject,
          cases: this.cases,
          protector: this.protector,
        }),
    );
    return result ?? { status: 'Preparing', version: command.expectedVersion };
  }
}
