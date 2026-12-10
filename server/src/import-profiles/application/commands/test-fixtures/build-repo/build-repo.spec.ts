import { buildRepo } from '@import-profiles/application/commands/test-fixtures/build-repo';

describe('buildRepo', () => {
  it('creates a repository double with independent mock methods', async () => {
    const first = buildRepo();
    const second = buildRepo();

    await first.findById('ws-1', 'profile-1');

    expect(first.findById).toHaveBeenCalledWith('ws-1', 'profile-1');
    expect(second.findById).not.toHaveBeenCalled();
  });
});
