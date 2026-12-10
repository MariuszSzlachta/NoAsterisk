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
import { changeDeliveryAccess } from '@privacy/application/commands/change-delivery-access/change-delivery-access';
import type {
  ChangeDeliveryAccess,
  DeliveryCredentials,
} from '@privacy/application/commands/change-delivery-access/types';

@Injectable()
export class ChangeDeliveryAccessHandler {
  constructor(
    private readonly getRequest: GetDataAccessRequestHandler,
    @Inject(DATA_ACCESS_REQUEST_REPOSITORY)
    private readonly cases: DataAccessRequestRepositoryPort,
    @Inject(DATA_ACCESS_PACKAGE_PROTECTOR)
    private readonly protector: DataAccessPackageProtectorPort,
  ) {}

  execute(
    actorRef: string,
    id: string,
    expectedVersion: number,
    change: ChangeDeliveryAccess,
  ): Promise<DeliveryCredentials | undefined> {
    return changeDeliveryAccess(
      this.getRequest,
      this.cases,
      this.protector,
      actorRef,
      id,
      expectedVersion,
      change,
    );
  }
}
