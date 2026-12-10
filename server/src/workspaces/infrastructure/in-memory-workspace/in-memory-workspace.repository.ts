import { Injectable } from '@nestjs/common';

import { Workspace } from '@workspaces/domain/workspace.entity';
import type { WorkspaceRepository } from '@workspaces/domain/ports/workspace.repository';

@Injectable()
export class InMemoryWorkspaceRepository implements WorkspaceRepository {
  private readonly store = new Map<string, Workspace>();

  async save(workspace: Workspace): Promise<Workspace> {
    const storedWorkspace = this.store.get(workspace.id);
    const createdAt = storedWorkspace
      ? new Date(storedWorkspace.createdAt)
      : new Date(workspace.createdAt);

    this.store.set(
      workspace.id,
      new Workspace(workspace.id, workspace.name, createdAt),
    );

    return workspace;
  }

  async findById(id: string): Promise<Workspace | undefined> {
    const workspace = this.store.get(id);
    if (!workspace) {
      return undefined;
    }

    return new Workspace(
      workspace.id,
      workspace.name,
      new Date(workspace.createdAt),
    );
  }

  async delete(id: string): Promise<void> {
    this.store.delete(id);
  }
}
