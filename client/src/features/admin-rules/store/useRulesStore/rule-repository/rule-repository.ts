import { isRuleRecord } from '#model/rules/is-rule-record';
import type { RuleRecord } from '#model/rules/rule-record';

import type { EncryptedRepository } from '#shared/adapters/persistence/ports';
import type { EncryptedPersistence } from '#shared/adapters/persistence/session/session-types';

export const createRuleRepository = (
  persistence: Pick<EncryptedPersistence, 'repository'>,
): EncryptedRepository<RuleRecord> =>
  persistence.repository<RuleRecord>(
    'rules',
    isRuleRecord,
    (record) => record.id,
  );
