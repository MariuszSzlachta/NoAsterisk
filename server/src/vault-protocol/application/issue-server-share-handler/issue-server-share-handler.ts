import { ForbiddenException, Inject, Injectable } from '@nestjs/common';
import { assertFreshVaultUnlockGrant } from '@shared/auth/auth-freshness';
import { SHARE_TTL_MS } from '@vault-protocol/application/issue-server-share-handler/share-ttl-ms';
import type {
  IssueServerShareCommand,
  IssueServerShareResult,
} from '@vault-protocol/application/issue-server-share-handler/types';
import {
  SERVER_SHARE_REPOSITORY,
  type ServerShareRepository,
} from '@vault-protocol/domain/ports/server-share.repository';

@Injectable()
export class IssueServerShareHandler {
  constructor(
    @Inject(SERVER_SHARE_REPOSITORY)
    private readonly repository: ServerShareRepository,
  ) {}

  async execute(
    command: IssueServerShareCommand,
  ): Promise<IssueServerShareResult> {
    assertFreshVaultUnlockGrant(command.user);
    if (command.deviceId.length === 0) {
      throw new ForbiddenException('Device enrollment required');
    }

    const share = await this.repository.issue(
      command.user.userId,
      command.user.workspaceId,
      command.deviceId,
    );
    if (share === undefined) {
      throw new ForbiddenException('Device enrollment required');
    }

    return {
      serverShare: Buffer.from(share).toString('base64'),
      expiresAt: new Date(Date.now() + SHARE_TTL_MS).toISOString(),
    };
  }
}
