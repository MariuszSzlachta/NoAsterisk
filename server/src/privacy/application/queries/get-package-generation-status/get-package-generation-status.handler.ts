import { Inject, Injectable } from '@nestjs/common';
import { GetDataAccessRequestHandler } from '@privacy/application/queries/get-data-access-request';
import {
  PACKAGE_GENERATION_LOCK,
  type PackageGenerationLockPort,
} from '@privacy/domain/ports/package-generation-lock';
import {
  DATA_ACCESS_REQUEST_REPOSITORY,
  type DataAccessRequestRepositoryPort,
} from '@privacy/domain/ports/data-access-request-repository';
import type { PackageGenerationStatus } from '@privacy/application/queries/get-package-generation-status/types';

@Injectable()
export class GetPackageGenerationStatusHandler {
  constructor(
    private readonly getRequest: GetDataAccessRequestHandler,
    @Inject(PACKAGE_GENERATION_LOCK)
    private readonly generation: PackageGenerationLockPort,
    @Inject(DATA_ACCESS_REQUEST_REPOSITORY)
    private readonly cases: DataAccessRequestRepositoryPort,
  ) {}

  async execute(id: string, version: number): Promise<PackageGenerationStatus> {
    await this.getRequest.execute(id);
    if (await this.generation.isActive(id, version)) {
      return { status: 'Preparing', version };
    }

    const receipt = await this.cases.findGenerationReceipt(id, version);
    if (receipt?.packageRevision === undefined) {
      return { status: 'NotStarted', version };
    }

    return { status: 'Ready', version, revision: receipt.packageRevision };
  }
}
