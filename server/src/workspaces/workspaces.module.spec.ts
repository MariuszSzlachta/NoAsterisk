import { MODULE_METADATA } from '@nestjs/common/constants';
import { WORKSPACE_REPOSITORY } from '@workspaces/domain/ports/workspace.repository';
import { WorkspacesModule } from '@workspaces/workspaces.module';

describe('WorkspacesModule', () => {
  it('exports the workspace repository token', () => {
    expect(
      Reflect.getMetadata(MODULE_METADATA.EXPORTS, WorkspacesModule),
    ).toContain(WORKSPACE_REPOSITORY);
  });
});
