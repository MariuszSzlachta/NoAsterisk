export interface UploadVaultCommand {
  readonly workspaceId: string;
  readonly encryptedBlob: string;
  readonly baseRevision: number;
}

export interface UploadVaultResult {
  readonly encryptedBlob: string;
  readonly byteSize: number;
  readonly revision: number;
  readonly contentHash: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}
