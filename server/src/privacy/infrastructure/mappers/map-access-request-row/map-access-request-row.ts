import { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';
import { dataAccessRecordSchema } from '@privacy/infrastructure/schemas/data-access-record';
import type { JsonValue } from '@shared/types/json-value';

export const mapAccessRequestRow = (record: JsonValue): DataAccessRequest =>
  new DataAccessRequest(dataAccessRecordSchema.parse(record));
