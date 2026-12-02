import { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';
import { dataAccessRecordSchema } from '@privacy/infrastructure/schemas/data-access-record';

export const mapAccessRequestRow = (record: unknown): DataAccessRequest =>
  new DataAccessRequest(dataAccessRecordSchema.parse(record));
