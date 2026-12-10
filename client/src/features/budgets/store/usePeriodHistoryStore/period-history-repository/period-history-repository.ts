import { isPeriodHistoryRecord } from '#features/budgets/model/is-period-history-record';
import type { PeriodHistoryRecord } from '#features/budgets/model/types/period-history-record';
import { encryptedPersistence } from '#shared/adapters/persistence/session';

export const periodHistoryRepository =
  encryptedPersistence.repository<PeriodHistoryRecord>(
    'period-history',
    isPeriodHistoryRecord,
    (record) => record.id,
  );
