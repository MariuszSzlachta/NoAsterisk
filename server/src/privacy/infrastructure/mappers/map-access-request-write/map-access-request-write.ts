import type { privacyDataAccessRequests } from '@shared/infrastructure/database/schema';
import type { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';
import { addCalendarMonths } from '@privacy/domain/dates/add-calendar-months';
import { privacyLocalDate } from '@privacy/domain/dates/privacy-local-date';
import { serializeJsonValue } from '@shared/infrastructure/serialize-json-value';

export const mapAccessRequestWrite = (
  request: DataAccessRequest,
): typeof privacyDataAccessRequests.$inferInsert => {
  const record = request.record;
  if (record.closedAt === undefined) {
    return {
      id: record.id,
      version: record.version,
      record: serializeJsonValue(record),
    };
  }

  return {
    id: record.id,
    version: record.version,
    purgeAt: new Date(
      `${addCalendarMonths(privacyLocalDate(record.closedAt), 12)}T00:00:00.000+02:00`,
    ),
    record: serializeJsonValue({
      id: record.id,
      type: 'Article15',
      receivedAt: record.receivedAt,
      responseAt: record.delivery?.at,
      outcome: record.approval?.package.decision.kind,
      closedAt: record.closedAt,
    }),
  };
};
