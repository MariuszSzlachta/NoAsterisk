import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';

import { Vault } from '@user-settings/domain/vault';
import { PostgresVaultRepository } from '@user-settings/infrastructure/postgres-vault';
import * as schema from '@shared/infrastructure/database/schema';
import { createPostgresTestConnection } from '@shared/testing/postgres-test-connection/create-postgres-test-connection';

describe('PostgresVaultRepository integration', () => {
  const { workspaces, vaults } = schema;
  const buildVault = (
    workspaceId: string,
    encryptedBlob: string,
    revision = 1,
  ): Vault =>
    new Vault(
      randomUUID(),
      workspaceId,
      encryptedBlob,
      `hash-${encryptedBlob}`,
      Buffer.byteLength(encryptedBlob, 'utf8'),
      revision,
      new Date('2026-09-10T00:00:00.000Z'),
      new Date('2026-09-10T00:00:00.000Z'),
    );
  const contextPromise = (async () => {
    const connection = await createPostgresTestConnection();
    const workspaceId = randomUUID();
    const repository = new PostgresVaultRepository(connection.database);
    await connection.database.insert(workspaces).values({
      id: workspaceId,
      name: 'Session 07 CAS test workspace',
      createdAt: new Date('2026-09-10T00:00:00.000Z'),
    });
    return { ...connection, repository, workspaceId };
  })();

  afterAll(async () => {
    const { database, pool, workspaceId } = await contextPromise;
    await database.delete(vaults).where(eq(vaults.workspaceId, workspaceId));
    await database.delete(workspaces).where(eq(workspaces.id, workspaceId));
    await pool.end();
  });

  it('allows only one concurrent writer for the same base revision', async () => {
    const { repository, workspaceId } = await contextPromise;
    const original = buildVault(workspaceId, 'ciphertext-original');
    await expect(
      repository.saveIfRevisionMatches(original, 0),
    ).resolves.toMatchObject({
      status: 'saved',
    });

    const candidateA = buildVault(workspaceId, 'ciphertext-a', 2);
    const candidateB = buildVault(workspaceId, 'ciphertext-b', 2);
    const results = await Promise.all([
      repository.saveIfRevisionMatches(candidateA, 1),
      repository.saveIfRevisionMatches(candidateB, 1),
    ]);

    expect(results.map((result) => result.status).toSorted()).toEqual([
      'conflict',
      'saved',
    ]);
    const snapshot = await repository.findByWorkspaceId(workspaceId);
    expect(snapshot?.revision).toBe(2);
    expect(['ciphertext-a', 'ciphertext-b']).toContain(snapshot?.encryptedBlob);
  });

  it('returns the same snapshot for an identical retry without advancing revision', async () => {
    const { repository, workspaceId } = await contextPromise;
    const current = await repository.findByWorkspaceId(workspaceId);
    if (!current) {
      throw new Error('Expected the CAS fixture to exist');
    }

    const retry = await repository.saveIfRevisionMatches(current, 1);

    expect(retry).toEqual({ status: 'saved', vault: current });
  });

  it('keeps a workspace read isolated from another workspace', async () => {
    const { database, repository, workspaceId } = await contextPromise;
    const otherWorkspaceId = randomUUID();
    await database.insert(workspaces).values({
      id: otherWorkspaceId,
      name: 'Session 07 isolation workspace',
      createdAt: new Date('2026-09-10T00:00:00.000Z'),
    });

    try {
      await repository.saveIfRevisionMatches(
        buildVault(otherWorkspaceId, 'ciphertext-other-workspace'),
        0,
      );
      await expect(
        repository.findByWorkspaceId(otherWorkspaceId),
      ).resolves.toMatchObject({
        workspaceId: otherWorkspaceId,
        encryptedBlob: 'ciphertext-other-workspace',
      });
      await expect(
        repository.findByWorkspaceId(workspaceId),
      ).resolves.toMatchObject({ workspaceId });
    } finally {
      await database
        .delete(vaults)
        .where(eq(vaults.workspaceId, otherWorkspaceId));
      await database
        .delete(workspaces)
        .where(eq(workspaces.id, otherWorkspaceId));
    }
  });
});
