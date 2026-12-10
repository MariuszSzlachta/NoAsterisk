import { drizzle } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';
import * as schema from '@shared/infrastructure/database/schema';
import { PostgresDualRootRotationRepository } from '@vault-protocol/infrastructure/repositories/postgres-dual-root-rotation';

describe('PostgresDualRootRotationRepository', () => {
  it('rejects preparation when the current recovery authority is absent', async () => {
    const client = new Client();
    Object.defineProperty(client, 'query', {
      value: jest.fn().mockResolvedValue({ rows: [] }),
    });
    const database = drizzle(client, { schema });
    const repository = new PostgresDualRootRotationRepository(database);

    await expect(
      repository.prepare(
        {
          userId: 'user-1',
          workspaceId: 'workspace-1',
          vaultId: 'vault-1',
          deviceId: 'device-1',
          currentKeyId: 'current-key',
          nextKeyId: 'next-key',
          nextRecoveryPublicKey: 'next-recovery-key',
          signingPublicKey: 'signing-key',
          envelopePurpose: 'device-wrap',
          envelope: 'opaque-envelope',
        },
        Date.now() + 60_000,
      ),
    ).rejects.toThrow('Dual-root vault rotation is unavailable');
  });
});
