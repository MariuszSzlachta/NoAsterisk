import type { AssertionDto } from '#shared/adapters/webauthn/allowlisted-webauthn-dto/types';

export interface VaultPasskeyContext {
  readonly accountId: string;
  readonly workspaceId: string;
  readonly vaultId: string;
  readonly keyId: string;
  readonly deviceId: string;
}

export interface VaultPasskeyResult {
  readonly credentialId: string;
  readonly prfKey: CryptoKey;
  readonly assertion: AssertionDto;
}
