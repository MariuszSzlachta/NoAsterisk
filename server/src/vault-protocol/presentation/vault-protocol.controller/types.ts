import type { z } from 'zod';

import type { issueServerShareSchema } from '@vault-protocol/presentation/vault-protocol.controller/issue-server-share-schema';
import type { rotateVaultSchema } from '@vault-protocol/presentation/vault-protocol.controller/rotate-vault-schema';

export type IssueServerShareDto = z.infer<typeof issueServerShareSchema>;
export type RotateVaultDto = z.infer<typeof rotateVaultSchema>;

export interface VaultServerShareResponse {
  readonly serverShare: string;
  readonly expiresAt: string;
}
