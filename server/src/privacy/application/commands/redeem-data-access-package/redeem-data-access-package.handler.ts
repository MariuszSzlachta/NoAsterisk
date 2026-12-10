import { Inject, Injectable } from '@nestjs/common';
import {
  DATA_ACCESS_REQUEST_REPOSITORY,
  type DataAccessRequestRepositoryPort,
} from '@privacy/domain/ports/data-access-request-repository';
import {
  DATA_ACCESS_PACKAGE_PROTECTOR,
  type DataAccessPackageProtectorPort,
} from '@privacy/domain/ports/data-access-package-protector';
import { redeemDataAccessPackage } from '@privacy/application/commands/redeem-data-access-package/redeem-data-access-package';
import type { DeliveryCredentials } from '@privacy/application/commands/change-delivery-access/types';

@Injectable()
export class RedeemDataAccessPackageHandler {
  constructor(
    @Inject(DATA_ACCESS_REQUEST_REPOSITORY)
    private readonly cases: DataAccessRequestRepositoryPort,
    @Inject(DATA_ACCESS_PACKAGE_PROTECTOR)
    private readonly protector: DataAccessPackageProtectorPort,
  ) {}

  execute(id: string, credentials: DeliveryCredentials): Promise<string> {
    return redeemDataAccessPackage(this.cases, this.protector, id, credentials);
  }
}
