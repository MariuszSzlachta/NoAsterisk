import { createPostgresQueryFixture } from '@privacy/testing/postgres-query-fixture';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from '@shared/infrastructure/database/schema';
import { PostgresSubjectDataRepository } from '@privacy/infrastructure/repositories/postgres-subject-data';
import type {
  SubjectAccount,
  SubjectAccountReader,
  SubjectDeviceReader,
} from '@privacy/infrastructure/repositories/postgres-subject-data/types';

describe('PostgresSubjectDataRepository read coordination', () => {
  const account: SubjectAccount = {
    id: 'subject',
    workspaceId: 'workspace',
    email: 'subject@example.test',
    role: 'Member',
    createdAt: new Date('2026-01-01'),
    preferences: {
      currency: 'PLN',
      dateFormat: 'YYYY-MM-DD',
      language: 'pl',
      theme: 'dark',
      homePage: 'dashboard',
    },
  };
  const receivedAt = '2026-01-31T12:00:00.000Z';

  it('handles deleted accounts, unlinked cases and accounts created after receipt', async () => {
    const accounts: jest.Mocked<SubjectAccountReader> = { findById: jest.fn() };
    const devices: jest.Mocked<SubjectDeviceReader> = { list: jest.fn() };
    const repository = new PostgresSubjectDataRepository(
      drizzle.mock({ schema }),
      accounts,
      devices,
    );
    const empty = [{ source: 'Devices', outcome: 'NoMatch', values: [] }];
    await expect(
      repository.read({ scope: ['Devices'], receivedAt }),
    ).resolves.toEqual(empty);
    expect(accounts.findById).not.toHaveBeenCalled();
    await expect(
      repository.read({
        accountId: account.id,
        scope: ['Devices'],
        receivedAt,
      }),
    ).resolves.toEqual(empty);
    accounts.findById.mockResolvedValue({
      ...account,
      createdAt: new Date('2026-02-01'),
    });
    await expect(
      repository.read({
        accountId: account.id,
        scope: ['Devices'],
        receivedAt,
      }),
    ).resolves.toEqual(empty);
    expect(devices.list).not.toHaveBeenCalled();
  });

  it('uses the verified account and workspace and filters devices by date', async () => {
    const accounts: jest.Mocked<SubjectAccountReader> = {
      findById: jest.fn().mockResolvedValue(account),
    };
    const older = {
      deviceId: 'device-old',
      vaultId: 'vault',
      keyId: 'key',
      status: 'active',
      createdAt: receivedAt,
      lastSeenAt: receivedAt,
    };
    const newer = {
      ...older,
      deviceId: 'device-new',
      createdAt: '2026-02-03T00:00:00.000Z',
    };
    const devices: jest.Mocked<SubjectDeviceReader> = {
      list: jest.fn().mockResolvedValue([older, newer]),
    };
    const repository = new PostgresSubjectDataRepository(
      drizzle.mock({ schema }),
      accounts,
      devices,
    );
    await expect(
      repository.read({
        accountId: account.id,
        scope: ['Account', 'Devices'],
        receivedAt,
      }),
    ).resolves.toEqual([
      {
        source: 'Account',
        outcome: 'Found',
        values: [expect.objectContaining({ email: account.email })],
      },
      { source: 'Devices', outcome: 'Found', values: [older] },
    ]);
    expect(devices.list).toHaveBeenCalledWith(account.id, account.workspaceId);
  });
  it('dispatches all backend sections and keeps no match distinct from found', async () => {
    const { database, query } = createPostgresQueryFixture();
    const accounts: jest.Mocked<SubjectAccountReader> = {
      findById: jest.fn().mockResolvedValue(account),
    };
    const devices: jest.Mocked<SubjectDeviceReader> = {
      list: jest.fn().mockResolvedValue([]),
    };
    const repository = new PostgresSubjectDataRepository(
      database,
      accounts,
      devices,
    );
    query.mockImplementation(async ({ text }) => {
      if (text.includes('from "permissions"')) {
        return {
          rows: [
            ['grant', 'workspace', account.workspaceId, ['read'], receivedAt],
          ],
        };
      }

      if (text.includes('from "invite_codes"')) {
        return {
          rows: [['invite', false, 'Used', receivedAt, null, receivedAt]],
        };
      }

      return { rows: [] };
    });
    await expect(
      repository.read({
        accountId: account.id,
        scope: ['Permissions', 'Invitations', 'Passkeys', 'Vault'],
        receivedAt,
      }),
    ).resolves.toEqual([
      {
        source: 'Permissions',
        outcome: 'Found',
        values: [expect.objectContaining({ id: 'grant', actions: ['read'] })],
      },
      {
        source: 'Invitations',
        outcome: 'Found',
        values: [
          expect.objectContaining({
            invitationId: 'invite',
            issuedBySubject: false,
          }),
        ],
      },
      { source: 'Passkeys', outcome: 'NoMatch', values: [] },
      { source: 'Vault', outcome: 'NoMatch', values: [] },
    ]);
    const invitationQuery = query.mock.calls.find(([statement]) =>
      statement.text.includes('from "invite_codes"'),
    );
    expect(invitationQuery?.[0].text).not.toContain('"code"');
    expect(invitationQuery?.[1]).toContain(account.id);
    expect(devices.list).not.toHaveBeenCalled();
  });
});
