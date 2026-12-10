import { InMemoryServerShareRepository } from '@vault-protocol/infrastructure/in-memory-server-share';

describe('InMemoryServerShareRepository', () => {
  it('does not enroll or issue a share for empty identifiers', async () => {
    const repository = new InMemoryServerShareRepository();

    await repository.enroll('', 'workspace-1', 'device-1');

    await expect(
      repository.issue('user-1', 'workspace-1', 'device-1'),
    ).resolves.toBeUndefined();
    await expect(
      repository.issue('user-1', '', 'device-1'),
    ).resolves.toBeUndefined();
    await expect(
      repository.issue('user-1', 'workspace-1', ''),
    ).resolves.toBeUndefined();
  });

  it('issues a seeded server share for the matching identifiers', async () => {
    const repository = new InMemoryServerShareRepository();

    await repository.enroll('user-1', 'workspace-1', 'device-1');

    await expect(
      repository.issue('user-1', 'workspace-1', 'device-1'),
    ).resolves.toBeInstanceOf(Uint8Array);
    await expect(
      repository.issue('user-2', 'workspace-1', 'device-1'),
    ).resolves.toBeUndefined();
  });
});
