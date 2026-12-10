import { InMemorySyncSnapshotRepository } from '@vault-protocol/infrastructure/in-memory-sync-snapshot';
import { syncSnapshotFixture } from '@vault-protocol/infrastructure/in-memory-sync-snapshot/sync-snapshot-fixture';

describe('InMemorySyncSnapshotRepository', () => {
  it('enforces CAS and workspace ownership', async () => {
    const repository = new InMemorySyncSnapshotRepository();
    await expect(
      repository.saveIfCurrent('user-1', 'workspace-1', syncSnapshotFixture, 0),
    ).resolves.toBe('saved');
    await expect(
      repository.saveIfCurrent(
        'user-1',
        'workspace-1',
        { ...syncSnapshotFixture, revision: 2 },
        0,
      ),
    ).resolves.toBe('conflict');
    await expect(
      repository.saveIfCurrent(
        'user-2',
        'workspace-1',
        { ...syncSnapshotFixture, revision: 2 },
        1,
      ),
    ).resolves.toBe('forbidden');
    await expect(
      repository.findLatest('user-1', 'workspace-1', 'vault-1'),
    ).resolves.toEqual(syncSnapshotFixture);
  });
});
