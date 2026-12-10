import { Inject, Injectable } from '@nestjs/common';
import type { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';
import {
  DATA_ACCESS_PACKAGE_PROTECTOR,
  type DataAccessPackageProtectorPort,
} from '@privacy/domain/ports/data-access-package-protector';
import { ReadVerifiedSubjectHandler } from '@privacy/application/queries/read-verified-subject';
import { RETAINED_COLLECTION_PURPOSE } from '@privacy/application/constants/retained-collection-purpose';

@Injectable()
export class RetainVerifiedSubjectHandler {
  constructor(
    private readonly readSubject: ReadVerifiedSubjectHandler,
    @Inject(DATA_ACCESS_PACKAGE_PROTECTOR)
    private readonly protector: DataAccessPackageProtectorPort,
  ) {}

  async execute(request: DataAccessRequest): Promise<string | null> {
    const { id, verification } = request.record;
    if (verification?.kind !== 'Verified') {
      return null;
    }

    const sections = await this.readSubject.execute(request);
    if (!sections.some(({ outcome }) => outcome === 'Found')) {
      return null;
    }

    return this.protector.seal(
      JSON.stringify(sections),
      JSON.stringify([RETAINED_COLLECTION_PURPOSE, id]),
    );
  }
}
