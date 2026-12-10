import { buildProfile } from '@import-profiles/application/commands/test-fixtures/build-profile';

describe('buildProfile', () => {
  it('creates a valid profile with deterministic defaults and overrides', () => {
    const profile = buildProfile({ id: 'profile-2', name: 'Other Bank' });

    expect(profile.id).toBe('profile-2');
    expect(profile.workspaceId).toBe('ws-1');
    expect(profile.name).toBe('Other Bank');
    expect(profile.columnMappings).toHaveLength(2);
  });
});
