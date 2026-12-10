import { Inject, Injectable } from '@nestjs/common';
import {
  DATA_ACCESS_PACKAGE_PROTECTOR,
  type DataAccessPackageProtectorPort,
} from '@privacy/domain/ports/data-access-package-protector';
import {
  DATA_ACCESS_REQUEST_REPOSITORY,
  type DataAccessRequestRepositoryPort,
} from '@privacy/domain/ports/data-access-request-repository';
import type { SubjectDataSection } from '@privacy/domain/ports/subject-data-repository/types';
import { retainedSubjectDataSchema } from '@privacy/application/ports/retained-subject-data';
import { RETAINED_COLLECTION_PURPOSE } from '@privacy/application/constants/retained-collection-purpose';
import { parseJsonValue } from '@shared/application/parse-json-value';

@Injectable()
export class ReadRetainedSubjectHandler {
  constructor(
    @Inject(DATA_ACCESS_REQUEST_REPOSITORY)
    private readonly cases: DataAccessRequestRepositoryPort,
    @Inject(DATA_ACCESS_PACKAGE_PROTECTOR)
    private readonly protector: DataAccessPackageProtectorPort,
  ) {}

  async execute(id: string): Promise<readonly SubjectDataSection[]> {
    const retained = await this.cases.findRetainedCollection(id);
    if (retained === undefined) {
      return [];
    }

    const decoded = parseJsonValue(
      this.protector.open(
        retained,
        JSON.stringify([RETAINED_COLLECTION_PURPOSE, id]),
      ),
    );
    return retainedSubjectDataSchema.parse(decoded);
  }
}
