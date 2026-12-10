import { buildCreateProps } from '@import-profiles/domain/test-support/build-import-profile-create-props';

describe('buildCreateProps', () => {
  it('creates valid profile props with deterministic defaults', () => {
    const props = buildCreateProps();

    expect(props.workspaceId).toBe('ws-1');
    expect(props.name).toBe('My Bank Profile');
    expect(props.columnMappings).toHaveLength(1);
  });
});
