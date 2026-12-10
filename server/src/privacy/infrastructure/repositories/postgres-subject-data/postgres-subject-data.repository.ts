import type { DrizzleDatabase } from '@shared/infrastructure/database/database-providers';
import type { BackendDataSource } from '@privacy/domain/aggregates/data-access-request/types';
import type { SubjectDataRepositoryPort } from '@privacy/domain/ports/subject-data-repository';
import type {
  SubjectDataLookup,
  SubjectDataSection,
} from '@privacy/domain/ports/subject-data-repository/types';
import type {
  SubjectAccountReader,
  SubjectDeviceReader,
} from '@privacy/infrastructure/repositories/postgres-subject-data/types';
import { mapSubjectAccount } from '@privacy/infrastructure/mappers/map-subject-account';
import { readSubjectPermissions } from '@privacy/infrastructure/operations/read-subject-permissions';
import { readSubjectInvitations } from '@privacy/infrastructure/operations/read-subject-invitations';
import { readSubjectPasskeys } from '@privacy/infrastructure/operations/read-subject-passkeys';
import { readSubjectVault } from '@privacy/infrastructure/operations/read-subject-vault';

export class PostgresSubjectDataRepository implements SubjectDataRepositoryPort {
  constructor(
    private readonly db: DrizzleDatabase,
    private readonly accounts: SubjectAccountReader,
    private readonly devices: SubjectDeviceReader,
  ) {}

  async read(
    lookup: SubjectDataLookup,
  ): Promise<readonly SubjectDataSection[]> {
    const cutoff = new Date(lookup.receivedAt);
    const account =
      lookup.accountId === undefined
        ? undefined
        : await this.accounts.findById(lookup.accountId);

    if (account === undefined || account.createdAt > cutoff) {
      return lookup.scope.map((source) => ({
        source,
        outcome: 'NoMatch',
        values: [],
      }));
    }

    const scope = {
      userId: account.id,
      workspaceId: account.workspaceId,
      cutoff,
    };
    const readers: Record<BackendDataSource, () => Promise<readonly object[]>> =
      {
        Account: async () => [mapSubjectAccount(account)],
        Permissions: () => readSubjectPermissions(this.db, scope),
        Invitations: () => readSubjectInvitations(this.db, scope),
        Passkeys: () => readSubjectPasskeys(this.db, scope),
        Devices: async () => {
          const devices = await this.devices.list(
            account.id,
            account.workspaceId,
          );
          return devices.filter(
            ({ createdAt }) => new Date(createdAt) <= cutoff,
          );
        },
        Vault: () => readSubjectVault(this.db, scope),
      };

    return Promise.all(
      lookup.scope.map(async (source): Promise<SubjectDataSection> => {
        const values = await readers[source]();
        return {
          source,
          outcome: values.length === 0 ? 'NoMatch' : 'Found',
          values,
        };
      }),
    );
  }
}
